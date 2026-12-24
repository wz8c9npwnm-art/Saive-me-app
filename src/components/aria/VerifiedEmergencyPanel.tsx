import { PhoneCall, ShieldCheck, AlertTriangle, MapPin, Users, Compass } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import type { AriaUrgencyLevel } from '../../types/domain';

interface VerifiedEmergencyPanelProps {
  urgencyLevel: AriaUrgencyLevel;
  onNavigate: (route: AppRoute) => void;
}

const VERIFIED_ACTIONS: ReadonlyArray<{
  label: string;
  route: AppRoute;
  description: string;
  icon: typeof AlertTriangle;
  emergency?: boolean;
}> = [
  {
    label: 'Emergency SOS',
    route: '/student/emergency',
    description: 'Open urgent alert controls',
    icon: AlertTriangle,
    emergency: true,
  },
  {
    label: 'Location Sharing',
    route: '/student/location',
    description: 'Share live location with consent',
    icon: MapPin,
  },
  {
    label: 'Trusted Contacts',
    route: '/student/contacts',
    description: 'Reach saved contacts',
    icon: Users,
  },
  {
    label: 'Safe Journey',
    route: '/student/journey',
    description: 'Plan a safe commute check-in',
    icon: Compass,
  },
];

/**
 * Distinct, always-separate panel displaying ONLY verified public emergency
 * information (Nigeria national 112) and direct sAIve me platform actions.
 * Visually separated from AI-generated guidance so users never confuse the two.
 */
export function VerifiedEmergencyPanel({
  urgencyLevel,
  onNavigate,
}: VerifiedEmergencyPanelProps) {
  const isUrgent = urgencyLevel === 'urgent';

  return (
    <aside
      aria-label="Verified emergency information"
      className="flex flex-col gap-4"
    >
      <section
        className={`rounded-xl border p-5 ${
          isUrgent
            ? 'border-[#E53945] bg-[#FFF5F5]'
            : 'border-[#CBD5E1] bg-white'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              isUrgent
                ? 'bg-[#E53945] text-white'
                : 'bg-[#17233A] text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#17233A]">
              Verified Emergency Information
            </h2>
            <p className="mt-0.5 text-xs text-[#4B5B73]">
              Official public number &middot; Separate from AI guidance
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-[#4B5B73]">
            Nigeria National Emergency Number
          </p>
          <a
            href="tel:112"
            className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#E53945] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C92A35] transition-colors tabular-nums"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            <span>Call 112 Now</span>
          </a>
          <p className="mt-2.5 text-xs leading-relaxed text-[#4B5B73]">
            112 is Nigeria&rsquo;s toll-free national emergency line for police, fire, and ambulance services. Outside Nigeria, call your local official emergency number.
          </p>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#4B5B73]">
          No university-specific security numbers are listed here until verified directly by your institution in sAIve me.
        </p>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h3 className="text-sm font-semibold text-[#17233A]">
          Quick Platform Actions
        </h3>
        <div className="mt-3 space-y-2">
          {VERIFIED_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.route}
                type="button"
                onClick={() => onNavigate(action.route)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  action.emergency
                    ? 'border-[#FAD2D5] bg-[#FFF5F5] text-[#C92A35] hover:border-[#E53945]'
                    : 'border-[#E2E8F0] bg-[#F7F9FC] text-[#17233A] hover:border-[#185ADB] hover:bg-[#EAF2FF]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold leading-tight">
                    {action.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-[11px] leading-tight ${
                      action.emergency ? 'text-[#9F222B]' : 'text-[#4B5B73]'
                    }`}
                  >
                    {action.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-4">
        <h3 className="text-xs font-semibold text-[#17233A]">
          Important Safety Boundary
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#4B5B73]">
          Chatting with ARIA <strong className="font-semibold text-[#17233A]">does not contact emergency responders, campus security, or trusted contacts</strong>. ARIA provides AI-generated safety guidance only and never replaces professional emergency services.
        </p>
      </section>
    </aside>
  );
}
