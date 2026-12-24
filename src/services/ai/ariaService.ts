import type {
  AriaChatResponse,
  AriaConversation,
  AriaHealthStatus,
  AriaMessage,
} from '../../types/domain';
import type { ServiceResult } from '../backend/apiClient';
import { getSupabaseClient, isSupabaseConfigured } from '../supabase/client';

export interface AriaHistoryTurn {
  role: 'user' | 'model';
  content: string;
}

export interface SendAriaOptions {
  message: string;
  history: AriaHistoryTurn[];
  accessToken?: string | null;
  signal?: AbortSignal;
}

/**
 * Generates a concise conversation title from the user's opening safety question.
 */
export function buildConversationTitle(message: string): string {
  const cleaned = message.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New safety chat';
  return cleaned.length > 48 ? `${cleaned.slice(0, 45).trimEnd()}…` : cleaned;
}

/**
 * Client service for ARIA.
 * All AI requests route strictly through POST /api/aria/chat on the server.
 * No AI API keys ever touch the browser bundle.
 */
export const ariaService = {
  /**
   * Checks whether the server-side AI endpoint is configured and reachable.
   */
  async checkHealth(signal?: AbortSignal): Promise<AriaHealthStatus | null> {
    try {
      const response = await fetch('/api/aria/health', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      });
      if (!response.ok) return null;
      return (await response.json()) as AriaHealthStatus;
    } catch {
      return null;
    }
  },

  /**
   * Sends a user message and bounded conversation history to the secure ARIA backend.
   */
  async sendMessage({
    message,
    history,
    accessToken,
    signal,
  }: SendAriaOptions): Promise<ServiceResult<AriaChatResponse>> {
    const trimmed = message.trim();
    if (!trimmed) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter a message before sending.',
      };
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    try {
      const response = await fetch('/api/aria/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: trimmed,
          history: history.slice(-14),
        }),
        signal,
      });

      interface AriaApiEnvelope {
        ok?: boolean;
        data?: AriaChatResponse;
        error?: string;
        code?: string;
      }

      let payload: AriaApiEnvelope | null = null;

      try {
        payload = (await response.json()) as AriaApiEnvelope;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.ok || !payload.data) {
        const errorCode =
          response.status === 401
            ? 'UNAUTHORIZED'
            : response.status === 400
              ? 'VALIDATION_ERROR'
              : response.status === 503
                ? 'NOT_CONFIGURED'
                : 'NETWORK_ERROR';

        return {
          ok: false,
          code: errorCode,
          error:
            payload?.error ||
            'Unable to reach ARIA right now. Please try again. If this is an emergency in Nigeria, call 112 immediately.',
        };
      }

      return { ok: true, data: payload.data };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          error: 'Request cancelled.',
        };
      }
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error:
          'Network connection lost while contacting ARIA. Please check your internet connection and try again. For urgent help in Nigeria, call 112.',
      };
    }
  },

  // -------------------------------------------------------------------------
  // Supabase Conversation History (strictly owner-scoped by PostgreSQL RLS)
  // -------------------------------------------------------------------------
  canPersistToSupabase(): boolean {
    return isSupabaseConfigured();
  },

  async listConversations(studentId: string): Promise<ServiceResult<AriaConversation[]>> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, code: 'NOT_CONFIGURED', error: 'Supabase is not configured.' };
    }

    const { data, error } = await client
      .from('aria_conversations')
      .select('id, student_id, title, created_at, updated_at')
      .eq('student_id', studentId)
      .order('updated_at', { ascending: false })
      .limit(40);

    if (error) {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Could not load conversation history.',
      };
    }

    return {
      ok: true,
      data: (data ?? []).map((row) => ({
        id: row.id,
        studentId: row.student_id,
        title: row.title || 'Safety conversation',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
    };
  },

  async createConversation(
    studentId: string,
    title: string
  ): Promise<ServiceResult<AriaConversation>> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, code: 'NOT_CONFIGURED', error: 'Supabase is not configured.' };
    }

    const { data, error } = await client
      .from('aria_conversations')
      .insert({ student_id: studentId, title })
      .select('id, student_id, title, created_at, updated_at')
      .single();

    if (error || !data) {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Could not start a new saved conversation.',
      };
    }

    return {
      ok: true,
      data: {
        id: data.id,
        studentId: data.student_id,
        title: data.title || title,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    };
  },

  async fetchMessages(conversationId: string): Promise<ServiceResult<AriaMessage[]>> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, code: 'NOT_CONFIGURED', error: 'Supabase is not configured.' };
    }

    const { data, error } = await client
      .from('aria_messages')
      .select('id, conversation_id, sender, content, created_at')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Could not load messages for this conversation.',
      };
    }

    return {
      ok: true,
      data: (data ?? []).map((row) => ({
        id: row.id,
        conversationId: row.conversation_id,
        sender: row.sender,
        content: row.content,
        createdAt: row.created_at,
        isAiGenerated: row.sender === 'aria',
        emergencyServicesContacted: row.sender === 'aria' ? false : undefined,
      })),
    };
  },

  async saveMessage(
    conversationId: string,
    sender: 'student' | 'aria',
    content: string
  ): Promise<ServiceResult<AriaMessage>> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, code: 'NOT_CONFIGURED', error: 'Supabase is not configured.' };
    }

    const { data, error } = await client
      .from('aria_messages')
      .insert({
        conversation_id: conversationId,
        sender,
        content,
      })
      .select('id, conversation_id, sender, content, created_at')
      .single();

    if (error || !data) {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Message could not be saved to your history.',
      };
    }

    // Touch updated_at so recent threads sort to the top.
    await client
      .from('aria_conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return {
      ok: true,
      data: {
        id: data.id,
        conversationId: data.conversation_id,
        sender: data.sender,
        content: data.content,
        createdAt: data.created_at,
        isAiGenerated: sender === 'aria',
        emergencyServicesContacted: sender === 'aria' ? false : undefined,
      },
    };
  },

  async deleteConversation(conversationId: string): Promise<ServiceResult<void>> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, code: 'NOT_CONFIGURED', error: 'Supabase is not configured.' };
    }

    const { error } = await client
      .from('aria_conversations')
      .delete()
      .eq('id', conversationId);

    if (error) {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Could not delete this conversation.',
      };
    }

    return { ok: true };
  },
};
