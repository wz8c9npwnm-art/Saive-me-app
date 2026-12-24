import { PhoneCall, Building2, ShieldCheck } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface ContactPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Contact"
          title="Information and emergency guidance."
          description="This website is currently published as an informational site only. We do not collect form submissions, personal messages, or account registrations here."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#FAD2D5] bg-[#FFF5F5] p-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E53945] text-white">
              <PhoneCall className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#17233A]">
              Active emergencies in Nigeria
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
              For immediate danger, medical emergencies, fire, or urgent assistance, call Nigeria&apos;s toll-free national emergency line or contact your campus security unit directly.
            </p>
            <a
              href="tel:112"
              className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#E53945] px-5 py-2 text-sm font-semibold text-white hover:bg-[#C92A35] transition-colors tabular-nums"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>Call 112</span>
            </a>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#17233A]">
              Institutional inquiries
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
              Official communication channels for universities, polytechnics, colleges, and student organisations will be published here when formal outreach opens.
            </p>
            <div className="mt-5">
              <Button variant="secondary" onClick={() => onNavigate('/universities')}>
                View Universities Overview
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-7">
          <div className="flex items-start gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#17233A]">
                Privacy &amp; data notice
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
                Because this site is informational only, please do not share sensitive personal details, passwords, or student identification numbers through unofficial channels. Review our privacy statement for full details.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/privacy-terms')}
                className="mt-3 text-sm font-semibold text-[#185ADB] hover:text-[#1348B5] underline underline-offset-4"
              >
                Read Privacy &amp; Terms
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
