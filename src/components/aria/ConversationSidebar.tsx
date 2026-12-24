import { Plus, MessageSquare, Trash2, Database, Clock } from 'lucide-react';
import type { AriaConversation } from '../../types/domain';

interface ConversationSidebarProps {
  conversations: AriaConversation[];
  activeId: string | null;
  loading: boolean;
  persistedInSupabase: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-NG', {
    month: 'short',
    day: 'numeric',
  });
}

export function ConversationSidebar({
  conversations,
  activeId,
  loading,
  persistedInSupabase,
  onSelect,
  onNew,
  onDelete,
}: ConversationSidebarProps) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white">
      <div className="border-b border-[#E2E8F0] p-3.5">
        <button
          type="button"
          onClick={onNew}
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[#185ADB] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#1348B5] transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Safety Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5">
        <p className="px-2 pb-2 text-xs font-medium text-[#64748B]">
          Conversation History
        </p>

        {loading ? (
          <div className="space-y-2 px-2 py-2">
            <div className="h-10 rounded-lg bg-[#F1F5F9] animate-pulse" />
            <div className="h-10 rounded-lg bg-[#F1F5F9] animate-pulse" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="rounded-lg bg-[#F7F9FC] px-3 py-5 text-center">
            <MessageSquare
              className="mx-auto h-5 w-5 text-[#94A3B8]"
              aria-hidden="true"
            />
            <p className="mt-2 text-xs font-medium text-[#4B5B73]">
              No conversations yet
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#64748B]">
              Ask ARIA a question to start your first thread.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conv) => {
              const active = conv.id === activeId;
              return (
                <li
                  key={conv.id}
                  className={`group flex items-center gap-1 rounded-lg transition-colors ${
                    active ? 'bg-[#EAF2FF]' : 'hover:bg-[#F7F9FC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(conv.id)}
                    aria-current={active ? 'true' : undefined}
                    className="min-w-0 flex-1 px-2.5 py-2.5 text-left"
                  >
                    <p
                      className={`truncate text-xs font-semibold ${
                        active ? 'text-[#185ADB]' : 'text-[#17233A]'
                      }`}
                    >
                      {conv.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
                      {formatShortDate(conv.updatedAt)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(conv.id)}
                    aria-label={`Delete conversation ${conv.title}`}
                    className="mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#94A3B8] hover:bg-white hover:text-[#C92A35] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-[#E2E8F0] px-3.5 py-3">
        <div className="flex items-start gap-2 text-[11px] leading-relaxed text-[#64748B]">
          {persistedInSupabase ? (
            <>
              <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#185ADB]" aria-hidden="true" />
              <span>Saved privately to your Supabase account with owner-only access.</span>
            </>
          ) : (
            <>
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
              <span>Session-only history. Connect Supabase to save conversations across sessions.</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
