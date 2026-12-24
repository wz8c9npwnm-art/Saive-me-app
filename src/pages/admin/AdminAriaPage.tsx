import { useEffect, useState } from 'react';
import { ShieldCheck, Lock, AlertTriangle, PhoneCall, Mic } from 'lucide-react';
import { ariaService } from '../../services/ai/ariaService';
import type { AriaHealthStatus } from '../../types/domain';

const GUARDRAILS = [
  {
    icon: AlertTriangle,
    title: 'Deterministic urgent escalation',
    detail:
      'In addition to AI reasoning, the backend scans messages for immediate danger keywords (violence, being followed, medical emergency, fire, self-harm) and enforces an urgent escalation banner advising users to call 112 immediately.',
  },
  {
    icon: PhoneCall,
    title: 'Verified emergency numbers only',
    detail:
      'ARIA is strictly instructed never to invent or guess campus security lines or hotlines. The only universal public emergency number surfaced is Nigeria’s verified 112 line, kept visually separate from AI-generated guidance.',
  },
  {
    icon: Lock,
    title: 'Server-side key isolation & privacy',
    detail:
      'All requests route through POST /api/aria/chat using server-side GEMINI_API_KEY credentials with store: false. Email addresses, phone numbers, passwords, and long numeric IDs are redacted before leaving the server.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest capability boundaries',
    detail:
      'ARIA explicitly states that chatting does not dispatch security, police, ambulance services, or trusted contacts. Every response separates general AI-generated guidance from verified emergency resources.',
  },
  {
    icon: Mic,
    title: 'Browser-native voice interaction',
    detail:
      'Voice dictation and read-aloud use the browser’s Web Speech API when supported, keeping raw audio off the application server and falling back cleanly on unsupported devices.',
  },
];

export function AdminAriaPage() {
  const [health, setHealth] = useState<AriaHealthStatus | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    ariaService.checkHealth(controller.signal).then((status) => {
      setHealth(status);
      setChecked(true);
    });
    return () => controller.abort();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          ARIA Policies &amp; Guardrails
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Active safety architecture and privacy controls for the server-side ARIA safety assistant.
        </p>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#17233A]">
          Backend Endpoint Status
        </h2>
        {!checked ? (
          <p className="mt-2 text-xs text-[#64748B]">Checking /api/aria/health&hellip;</p>
        ) : !health ? (
          <p className="mt-2 text-xs text-[#C92A35]">
            Could not reach /api/aria/health right now.
          </p>
        ) : (
          <dl className="mt-3 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-[#F7F9FC] p-3">
              <dt className="text-[#64748B]">AI Service</dt>
              <dd className="mt-1 font-semibold text-[#17233A]">
                {health.available ? 'Configured' : 'Awaiting server key'}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F7F9FC] p-3">
              <dt className="text-[#64748B]">Model</dt>
              <dd className="mt-1 font-mono font-semibold text-[#185ADB]">
                {health.model}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F7F9FC] p-3">
              <dt className="text-[#64748B]">Session Verification</dt>
              <dd className="mt-1 font-semibold text-[#17233A]">
                {health.authRequired ? 'Supabase JWT required' : 'Preview mode (Supabase unset)'}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F7F9FC] p-3">
              <dt className="text-[#64748B]">Conversation Storage</dt>
              <dd className="mt-1 font-semibold text-[#17233A]">
                {health.persistenceMode === 'supabase' ? 'Supabase RLS' : 'In-memory session only'}
              </dd>
            </div>
          </dl>
        )}
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {GUARDRAILS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="rounded-xl border border-[#E2E8F0] bg-white p-6"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="mt-3 text-base font-semibold text-[#17233A]">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">{item.detail}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
