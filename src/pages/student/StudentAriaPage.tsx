import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  History,
  X,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  PhoneCall,
  Lock,
} from 'lucide-react';
import { normalizeRoute, type AppRoute } from '../../app/routes';
import { useAuth } from '../../contexts/AuthContext';
import {
  ariaService,
  buildConversationTitle,
  type AriaHistoryTurn,
} from '../../services/ai/ariaService';
import {
  isVoiceInputSupported,
  isVoiceOutputSupported,
  speakText,
  startVoiceInput,
  stopSpeaking,
  type VoiceInputSession,
} from '../../services/ai/voiceService';
import type {
  AriaConversation,
  AriaHealthStatus,
  AriaMessage,
  AriaUrgencyLevel,
} from '../../types/domain';
import { AriaMessageContent } from '../../components/aria/AriaMessageContent';
import { ConversationSidebar } from '../../components/aria/ConversationSidebar';
import { VerifiedEmergencyPanel } from '../../components/aria/VerifiedEmergencyPanel';
import { Button } from '../../components/shared/Button';

interface StudentAriaPageProps {
  onNavigate: (route: AppRoute) => void;
}

const STARTER_PROMPTS: ReadonlyArray<string> = [
  'What checklist should I follow before leaving the library after dark?',
  'I think someone might be following me on my walk back — what should I do?',
  'How do I set up Trusted Contacts and Location Sharing in sAIve me?',
  'What should I do during a medical emergency on campus?',
];

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
}

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StudentAriaPage({ onNavigate }: StudentAriaPageProps) {
  const { user, session, supabaseConfigured } = useAuth();
  const canPersist = supabaseConfigured && Boolean(user?.id);

  // Server health status (honest readiness check, never guesses)
  const [health, setHealth] = useState<AriaHealthStatus | null>(null);
  const [healthChecked, setHealthChecked] = useState(false);

  // Conversation state
  const [conversations, setConversations] = useState<AriaConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messagesByConv, setMessagesByConv] = useState<Record<string, AriaMessage[]>>({});
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [mobileEmergencyOpen, setMobileEmergencyOpen] = useState(false);

  // Composer & request state
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<{ text: string; retryPrompt: string } | null>(null);

  // Voice state
  const voiceInputAvailable = useMemo(() => isVoiceInputSupported(), []);
  const voiceOutputAvailable = useMemo(() => isVoiceOutputSupported(), []);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const voiceSessionRef = useRef<VoiceInputSession | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const activeMessages = useMemo(
    () => (activeConversationId ? messagesByConv[activeConversationId] ?? [] : []),
    [activeConversationId, messagesByConv]
  );

  // Highest urgency level present in the active conversation
  const activeUrgency: AriaUrgencyLevel = useMemo(() => {
    let highest: AriaUrgencyLevel = 'standard';
    for (const msg of activeMessages) {
      if (msg.urgencyLevel === 'urgent') return 'urgent';
      if (msg.urgencyLevel === 'elevated') highest = 'elevated';
    }
    return highest;
  }, [activeMessages]);

  const latestAriaMessage = useMemo(() => {
    for (let i = activeMessages.length - 1; i >= 0; i -= 1) {
      if (activeMessages[i].sender === 'aria' && !activeMessages[i].error) {
        return activeMessages[i];
      }
    }
    return null;
  }, [activeMessages]);

  // Check backend health once on mount
  useEffect(() => {
    const controller = new AbortController();
    ariaService.checkHealth(controller.signal).then((status) => {
      setHealth(status);
      setHealthChecked(true);
    });
    return () => controller.abort();
  }, []);

  // Load saved conversations from Supabase when authenticated
  useEffect(() => {
    if (!canPersist || !user?.id) {
      return;
    }
    let cancelled = false;
    setLoadingHistory(true);
    setHistoryError(null);

    ariaService.listConversations(user.id).then((res) => {
      if (cancelled) return;
      if (res.ok && res.data) {
        setConversations(res.data);
      } else {
        setHistoryError(res.error ?? 'Could not load saved conversations.');
      }
      setLoadingHistory(false);
    });

    return () => {
      cancelled = true;
    };
  }, [canPersist, user?.id]);

  // Stop voice sessions on unmount
  useEffect(() => {
    return () => {
      voiceSessionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  // Scroll smoothly to latest message when thread grows
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeMessages.length, sending]);

  const handleSelectConversation = useCallback(
    async (id: string) => {
      setActiveConversationId(id);
      setMobileHistoryOpen(false);
      setSendError(null);
      stopSpeaking();
      setSpeakingMessageId(null);

      if (canPersist && !messagesByConv[id]) {
        const res = await ariaService.fetchMessages(id);
        if (res.ok && res.data) {
          setMessagesByConv((prev) => ({ ...prev, [id]: res.data ?? [] }));
        } else {
          setHistoryError(res.error ?? 'Could not load messages.');
        }
      }
    },
    [canPersist, messagesByConv]
  );

  const handleNewConversation = useCallback(() => {
    setActiveConversationId(null);
    setSendError(null);
    setVoiceError(null);
    setMobileHistoryOpen(false);
    stopSpeaking();
    setSpeakingMessageId(null);
    inputRef.current?.focus();
  }, []);

  const handleDeleteConversation = useCallback(
    async (id: string) => {
      if (canPersist) {
        const res = await ariaService.deleteConversation(id);
        if (!res.ok) {
          setHistoryError(res.error ?? 'Could not delete conversation.');
          return;
        }
      }
      setConversations((prev) => prev.filter((c) => c.id !== id));
      setMessagesByConv((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    },
    [canPersist, activeConversationId]
  );

  const handleSpeakToggle = useCallback(
    (msg: AriaMessage) => {
      if (speakingMessageId === msg.id) {
        stopSpeaking();
        setSpeakingMessageId(null);
        return;
      }
      const started = speakText(msg.content, {
        onEnd: () => setSpeakingMessageId(null),
        onError: () => setSpeakingMessageId(null),
      });
      if (started) {
        setSpeakingMessageId(msg.id);
      }
    },
    [speakingMessageId]
  );

  const handleVoiceInputToggle = useCallback(() => {
    setVoiceError(null);
    stopSpeaking();
    setSpeakingMessageId(null);

    if (listening) {
      voiceSessionRef.current?.stop();
      voiceSessionRef.current = null;
      setListening(false);
      return;
    }

    const baseText = input.trim();
    const sessionHandle = startVoiceInput({
      onTranscript: (transcript) => {
        setInput(baseText ? `${baseText} ${transcript}` : transcript);
      },
      onError: (friendlyMessage) => {
        setVoiceError(friendlyMessage);
        setListening(false);
        voiceSessionRef.current = null;
      },
      onEnd: () => {
        setListening(false);
        voiceSessionRef.current = null;
      },
    });

    if (sessionHandle) {
      voiceSessionRef.current = sessionHandle;
      setListening(true);
    }
  }, [input, listening]);

  const sendPrompt = useCallback(
    async (rawText: string, options?: { isRetry?: boolean }) => {
      const trimmed = rawText.trim();
      if (!trimmed || sending) return;
      const isRetry = Boolean(options?.isRetry);

      if (listening) {
        voiceSessionRef.current?.stop();
        voiceSessionRef.current = null;
        setListening(false);
      }
      stopSpeaking();
      setSpeakingMessageId(null);
      setVoiceError(null);
      setSendError(null);
      if (!isRetry) setInput('');
      setSending(true);

      const nowIso = new Date().toISOString();
      let convId = activeConversationId;

      // Ensure a conversation thread exists
      if (!convId) {
        const title = buildConversationTitle(trimmed);
        if (canPersist && user?.id) {
          const created = await ariaService.createConversation(user.id, title);
          if (created.ok && created.data) {
            convId = created.data.id;
            setConversations((prev) => [created.data!, ...prev]);
            setActiveConversationId(convId);
          } else {
            // Fall back to in-memory thread cleanly if DB insert fails
            convId = makeLocalId('conv');
            setHistoryError('Could not save this chat to your account; showing it for this session only.');
            setConversations((prev) => [
              {
                id: convId!,
                studentId: user.id,
                title,
                createdAt: nowIso,
                updatedAt: nowIso,
              },
              ...prev,
            ]);
            setActiveConversationId(convId);
          }
        } else {
          convId = makeLocalId('conv');
          setConversations((prev) => [
            {
              id: convId!,
              studentId: 'session',
              title,
              createdAt: nowIso,
              updatedAt: nowIso,
            },
            ...prev,
          ]);
          setActiveConversationId(convId);
        }
      } else {
        setConversations((prev) => {
          const updated = prev.map((c) =>
            c.id === convId ? { ...c, updatedAt: nowIso } : c
          );
          return [...updated].sort(
            (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
        });
      }

      const existingMessages = messagesByConv[convId] ?? [];
      const historySource = isRetry
        ? existingMessages.slice(0, -1)
        : existingMessages;
      const historyPayload: AriaHistoryTurn[] = historySource
        .filter((m) => !m.error)
        .slice(-14)
        .map((m) => ({
          role: m.sender === 'student' ? 'user' : 'model',
          content: m.content,
        }));

      let userMsgId =
        isRetry && existingMessages.length > 0
          ? existingMessages[existingMessages.length - 1].id
          : makeLocalId('msg-u');

      if (!isRetry) {
        const userMessage: AriaMessage = {
          id: userMsgId,
          conversationId: convId,
          sender: 'student',
          content: trimmed,
          createdAt: nowIso,
        };

        setMessagesByConv((prev) => ({
          ...prev,
          [convId!]: [...(prev[convId!] ?? []), userMessage],
        }));
      }

      // Send to secure server-side Gemini route
      const res = await ariaService.sendMessage({
        message: trimmed,
        history: historyPayload,
        accessToken: session?.access_token ?? null,
      });

      if (!res.ok || !res.data) {
        const errorText =
          res.error ||
          'Unable to reach ARIA right now. Please try again. For urgent help in Nigeria, call 112.';
        setSendError({ text: errorText, retryPrompt: trimmed });
        setSending(false);
        return;
      }

      const data = res.data;

      // Update user message if server redacted accidental PII
      if (data.piiRedacted) {
        setMessagesByConv((prev) => ({
          ...prev,
          [convId!]: (prev[convId!] ?? []).map((m) =>
            m.id === userMsgId ? { ...m, piiRedacted: true } : m
          ),
        }));
      }

      const ariaMsg: AriaMessage = {
        id: makeLocalId('msg-a'),
        conversationId: convId,
        sender: 'aria',
        content: data.reply,
        createdAt: data.generatedAt || new Date().toISOString(),
        urgencyLevel: data.urgencyLevel,
        suggestedRoutes: data.suggestedRoutes,
        followUpPrompts: data.followUpPrompts,
        verifiedResources: data.verifiedResources,
        isAiGenerated: true,
        emergencyServicesContacted: false,
      };

      setMessagesByConv((prev) => ({
        ...prev,
        [convId!]: [...(prev[convId!] ?? []), ariaMsg],
      }));

      // Persist both turns in Supabase when configured and authenticated
      if (canPersist && !convId.startsWith('conv-')) {
        void ariaService.saveMessage(convId, 'student', data.piiRedacted ? '[Message contained private details that were redacted before AI processing.]' : trimmed);
        void ariaService.saveMessage(convId, 'aria', data.reply);
      }

      if (autoSpeak && voiceOutputAvailable) {
        const started = speakText(ariaMsg.content, {
          onEnd: () => setSpeakingMessageId(null),
          onError: () => setSpeakingMessageId(null),
        });
        if (started) {
          setSpeakingMessageId(ariaMsg.id);
        }
      }

      setSending(false);
    },
    [
      activeConversationId,
      autoSpeak,
      canPersist,
      listening,
      messagesByConv,
      sending,
      session?.access_token,
      user?.id,
      voiceOutputAvailable,
    ]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            ARIA Safety Assistant
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Personal safety guidance powered by a secure server-side AI service &middot; Not a replacement for emergency responders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#17233A] hover:bg-[#F7F9FC] xl:hidden"
          >
            <History className="h-4 w-4 text-[#4B5B73]" aria-hidden="true" />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileEmergencyOpen((v) => !v)}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#FAD2D5] bg-[#FFF5F5] px-3 py-1.5 text-xs font-semibold text-[#C92A35] hover:border-[#E53945] lg:hidden"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{mobileEmergencyOpen ? 'Hide 112 Info' : 'Verified 112 Info'}</span>
          </button>

          {voiceOutputAvailable && (
            <button
              type="button"
              onClick={() => {
                if (autoSpeak) {
                  stopSpeaking();
                  setSpeakingMessageId(null);
                }
                setAutoSpeak((v) => !v);
              }}
              aria-pressed={autoSpeak}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                autoSpeak
                  ? 'border-[#185ADB] bg-[#EAF2FF] text-[#185ADB]'
                  : 'border-[#E2E8F0] bg-white text-[#4B5B73] hover:text-[#17233A]'
              }`}
            >
              {autoSpeak ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Auto-read {autoSpeak ? 'On' : 'Off'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Urgent Escalation Banner (deterministic + AI assessment) */}
      {activeUrgency === 'urgent' && (
        <div
          role="alert"
          className="rounded-xl border border-[#E53945] bg-[#FFF5F5] p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#E53945]"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-bold text-[#9F222B]">
                  Urgent Safety Notice &mdash; Verified Action Required
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#17233A]">
                  ARIA has <strong className="font-semibold">not contacted emergency responders or campus security</strong>. If you are in immediate danger in Nigeria, call <strong className="font-semibold tabular-nums">112</strong> right now or use Emergency SOS and reach a trusted contact.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href="tel:112"
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#E53945] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C92A35] transition-colors"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>Call 112</span>
              </a>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('/student/emergency')}
              >
                Emergency SOS
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Backend Unavailable Notice */}
      {healthChecked && health && !health.available && (
        <div
          role="status"
          className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-3.5 text-xs leading-relaxed text-[#17233A]"
        >
          <p className="font-semibold">ARIA AI service is not yet configured on the server</p>
          <p className="mt-1 text-[#4B5B73]">
            No simulated replies are generated. Please ensure the server-side <code className="font-mono text-[#185ADB]">GEMINI_API_KEY</code> is set in <strong>Settings &gt; Secrets</strong>. Verified emergency resources remain available in the side panel.
          </p>
        </div>
      )}

      {/* Mobile Collapsible Verified Emergency Panel */}
      {mobileEmergencyOpen && (
        <div className="lg:hidden">
          <VerifiedEmergencyPanel urgencyLevel={activeUrgency} onNavigate={onNavigate} />
        </div>
      )}

      {/* Main 3-column Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[248px_minmax(0,1fr)_292px]">
        {/* Desktop History Rail */}
        <div className="hidden xl:block xl:h-[680px]">
          <ConversationSidebar
            conversations={conversations}
            activeId={activeConversationId}
            loading={loadingHistory}
            persistedInSupabase={canPersist}
            onSelect={handleSelectConversation}
            onNew={handleNewConversation}
            onDelete={handleDeleteConversation}
          />
        </div>

        {/* Center Chat Workspace */}
        <section
          aria-label="ARIA conversation"
          className="flex min-h-[560px] flex-col rounded-xl border border-[#E2E8F0] bg-white lg:h-[680px]"
        >
          {/* Chat Header Bar */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#17233A]">
                  ARIA &middot; AI Guidance
                </p>
                <p className="truncate text-[11px] text-[#64748B]">
                  Responses are AI-generated &middot; Does not dispatch responders
                </p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#64748B] shrink-0">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Private server route</span>
            </div>
          </div>

          {historyError && (
            <div className="border-b border-[#E2E8F0] bg-[#F7F9FC] px-5 py-2.5 text-xs text-[#4B5B73] flex items-center justify-between gap-3">
              <span>{historyError}</span>
              <button
                type="button"
                onClick={() => setHistoryError(null)}
                className="font-medium text-[#185ADB] hover:underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            {activeMessages.length === 0 ? (
              <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-6 text-center sm:py-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#185ADB]">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#17233A]">
                  How can I help you stay safe today?
                </h2>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#4B5B73]">
                  Ask about preventive campus safety, emergency procedures, navigating sAIve me, or calm next steps for an uneasy situation.
                </p>

                <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => void sendPrompt(starter)}
                      disabled={sending}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-4 py-3 text-left text-xs leading-relaxed text-[#17233A] hover:border-[#185ADB] hover:bg-[#EAF2FF] transition-colors disabled:opacity-60"
                    >
                      {starter}
                    </button>
                  ))}
                </div>

                <p className="mt-6 text-xs text-[#64748B]">
                  Please avoid sharing passwords, matric numbers, or exact home addresses in chat.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {activeMessages.map((msg) => {
                  const isStudent = msg.sender === 'student';

                  if (isStudent) {
                    return (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#185ADB] px-4 py-3 text-sm leading-relaxed text-white sm:max-w-[75%]">
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-[#64748B]">
                          <span>You</span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="tabular-nums">{formatTime(msg.createdAt)}</span>
                        </div>
                        {msg.piiRedacted && (
                          <p className="mt-1 max-w-[85%] text-right text-[11px] text-[#4B5B73]">
                            Private details (email, phone, or ID numbers) were removed before sending to the AI model.
                          </p>
                        )}
                      </div>
                    );
                  }

                  return (
                    <article key={msg.id} className="flex flex-col items-start">
                      <div className="mb-1.5 flex w-full items-center justify-between gap-2 text-[11px] text-[#64748B]">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-[#185ADB]" aria-hidden="true" />
                          <span className="font-semibold text-[#17233A]">ARIA</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>AI-generated guidance</span>
                          {msg.createdAt && (
                            <>
                              <span aria-hidden="true">&middot;</span>
                              <span className="tabular-nums">{formatTime(msg.createdAt)}</span>
                            </>
                          )}
                        </div>
                        {voiceOutputAvailable && (
                          <button
                            type="button"
                            onClick={() => handleSpeakToggle(msg)}
                            aria-label={
                              speakingMessageId === msg.id
                                ? 'Stop reading message aloud'
                                : 'Read message aloud'
                            }
                            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#4B5B73] hover:bg-[#EAF2FF] hover:text-[#185ADB] transition-colors"
                          >
                            {speakingMessageId === msg.id ? (
                              <>
                                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Listen</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div
                        className={`w-full max-w-[92%] rounded-2xl rounded-tl-sm border px-4 py-3.5 sm:max-w-[85%] ${
                          msg.urgencyLevel === 'urgent'
                            ? 'border-[#FAD2D5] bg-[#FFF9F9]'
                            : 'border-[#E2E8F0] bg-[#F7F9FC]'
                        }`}
                      >
                        <AriaMessageContent text={msg.content} />

                        {/* Platform Navigation Suggestions */}
                        {msg.suggestedRoutes && msg.suggestedRoutes.length > 0 && (
                          <div className="mt-4 border-t border-[#E2E8F0] pt-3">
                            <p className="text-[11px] font-semibold text-[#4B5B73]">
                              Helpful sAIve me pages
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {msg.suggestedRoutes.map((routeItem) => {
                                const safeTarget = normalizeRoute(routeItem.path);
                                const isEmergencyLink = safeTarget === '/student/emergency';
                                return (
                                  <button
                                    key={routeItem.path}
                                    type="button"
                                    onClick={() => onNavigate(safeTarget)}
                                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                      isEmergencyLink
                                        ? 'border-[#E53945] bg-[#FFF5F5] text-[#C92A35] hover:bg-[#E53945] hover:text-white'
                                        : 'border-[#CBD5E1] bg-white text-[#185ADB] hover:border-[#185ADB] hover:bg-[#EAF2FF]'
                                    }`}
                                  >
                                    <span>{routeItem.label}</span>
                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <p className="mt-3 text-[11px] text-[#64748B]">
                          Reminder: This reply is AI-generated guidance. No emergency responders have been contacted.
                        </p>
                      </div>
                    </article>
                  );
                })}

                {/* Thinking indicator */}
                {sending && (
                  <div className="flex items-center gap-2.5 text-xs text-[#4B5B73]" role="status">
                    <div
                      className="h-4 w-4 animate-spin rounded-full border-2 border-[#CBD5E1] border-t-[#185ADB]"
                      aria-hidden="true"
                    />
                    <span>ARIA is preparing safety guidance&hellip;</span>
                  </div>
                )}

                {/* Honest error + retry */}
                {sendError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#FAD2D5] bg-[#FFF5F5] px-4 py-3 text-xs text-[#17233A]"
                  >
                    <p className="font-semibold text-[#9F222B]">Unable to send message</p>
                    <p className="mt-1 leading-relaxed">{sendError.text}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void sendPrompt(sendError.retryPrompt, { isRetry: true })
                        }
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-semibold text-[#17233A] hover:border-[#185ADB] hover:text-[#185ADB]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Try again</span>
                      </button>
                      <a
                        href="tel:112"
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#E53945] px-3 py-1.5 font-semibold text-white hover:bg-[#C92A35]"
                      >
                        <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Call 112</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Conversational Follow-up Suggestions */}
                {!sending &&
                  latestAriaMessage?.followUpPrompts &&
                  latestAriaMessage.followUpPrompts.length > 0 && (
                    <div className="pt-1">
                      <p className="mb-2 text-[11px] font-medium text-[#64748B]">
                        Suggested follow-ups
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {latestAriaMessage.followUpPrompts.map((followUp) => (
                          <button
                            key={followUp}
                            type="button"
                            onClick={() => void sendPrompt(followUp)}
                            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-left text-xs text-[#17233A] hover:border-[#185ADB] hover:bg-[#EAF2FF] transition-colors"
                          >
                            {followUp}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#E2E8F0] bg-white p-3.5 sm:p-4"
          >
            {voiceError && (
              <p role="status" className="mb-2 text-xs text-[#C92A35]">
                {voiceError}
              </p>
            )}
            {listening && (
              <p role="status" className="mb-2 text-xs font-medium text-[#185ADB]">
                Listening&hellip; speak clearly, then tap the microphone to stop.
              </p>
            )}

            <div className="flex items-end gap-2">
              {voiceInputAvailable && (
                <button
                  type="button"
                  onClick={handleVoiceInputToggle}
                  aria-label={listening ? 'Stop voice dictation' : 'Start voice dictation'}
                  aria-pressed={listening}
                  className={`inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    listening
                      ? 'border-[#E53945] bg-[#FFF5F5] text-[#E53945]'
                      : 'border-[#CBD5E1] bg-white text-[#4B5B73] hover:border-[#185ADB] hover:text-[#185ADB]'
                  }`}
                >
                  {listening ? (
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Mic className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}

              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={2000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendPrompt(input);
                  }
                }}
                placeholder="Ask ARIA a personal safety question..."
                aria-label="Message ARIA safety assistant"
                className="min-h-[44px] max-h-32 flex-1 resize-none rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
              />

              <Button
                type="submit"
                size="md"
                disabled={sending || !input.trim()}
                className="min-h-[44px] shrink-0"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
              <span>
                {voiceInputAvailable
                  ? 'Press Enter to send, Shift+Enter for new line, or use voice.'
                  : 'Press Enter to send, Shift+Enter for new line.'}
              </span>
              <span className="tabular-nums">{input.length}/2000</span>
            </div>
          </form>
        </section>

        {/* Desktop Verified Emergency Info Rail */}
        <div className="hidden lg:block">
          <VerifiedEmergencyPanel urgencyLevel={activeUrgency} onNavigate={onNavigate} />
        </div>
      </div>

      {/* Mobile Slide-Over History Drawer */}
      {mobileHistoryOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-[#17233A]/40"
            onClick={() => setMobileHistoryOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-[290px] max-w-[85vw] flex-col bg-white p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-sm font-semibold text-[#17233A]">ARIA History</span>
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label="Close conversation history"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5B73] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <ConversationSidebar
                conversations={conversations}
                activeId={activeConversationId}
                loading={loadingHistory}
                persistedInSupabase={canPersist}
                onSelect={handleSelectConversation}
                onNew={handleNewConversation}
                onDelete={handleDeleteConversation}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
