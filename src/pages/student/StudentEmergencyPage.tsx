import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { emergencyService } from '../../services/emergency/emergencyService';
import type { AlertType } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

const ALERT_TYPES: ReadonlyArray<{ id: AlertType; label: string; desc: string }> = [
  {
    id: 'sos_immediate',
    label: 'Immediate SOS',
    desc: 'Urgent physical safety threat requiring immediate escalation.',
  },
  {
    id: 'unsafe_environment',
    label: 'Unsafe Environment',
    desc: 'Report poorly lit route, suspicious activity, or immediate concern.',
  },
  {
    id: 'medical_assistance',
    label: 'Medical Assistance',
    desc: 'Request campus health centre or emergency medical routing.',
  },
  {
    id: 'escort_request',
    label: 'Safety Escort Request',
    desc: 'Request security accompaniment across campus during late hours.',
  },
];

export function StudentEmergencyPage() {
  const [selectedType, setSelectedType] = useState<AlertType>('sos_immediate');
  const [note, setNote] = useState('');
  const [serviceResponse, setServiceResponse] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleTestTrigger = async () => {
    setChecking(true);
    setServiceResponse(null);
    try {
      const result = await emergencyService.triggerAlert({
        type: selectedType,
        severity: selectedType === 'sos_immediate' ? 'critical' : 'high',
        note: note.trim() || undefined,
      });
      setServiceResponse(
        result.ok
          ? 'Alert dispatched.'
          : result.error ?? 'Emergency dispatch is unavailable.'
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Emergency SOS Workflow
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Interface specification for deliberate emergency alert escalation.
        </p>
      </div>

      <IntegrationNotice
        tone="emergency"
        title="Live emergency dispatch is NOT operational"
        description="Triggering this control calls emergencyService.triggerAlert(), which intentionally refuses to transmit or fabricate an alert until Supabase and SMS/push relays are connected. In a real emergency, call 112 immediately."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-[#17233A]">
            Step 1. Select alert category
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ALERT_TYPES.map((item) => {
              const active = selectedType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedType(item.id)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#E53945] bg-[#FFF5F5]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#17233A]">{item.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5B73]">{item.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <label
              htmlFor="sos-note"
              className="block text-sm font-medium text-[#17233A]"
            >
              Optional context note (prepared payload field)
            </label>
            <textarea
              id="sos-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Landmark, hostel block, or brief situation note..."
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5 flex flex-col">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF5F5] text-[#E53945]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#17233A]">
            Step 2. Verify dispatch contract
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
            In production, this confirmation persists an encrypted record in <span className="font-[var(--font-mono)] text-xs text-[#17233A]">emergency_alerts</span>, attaches opt-in coordinates, and triggers SMS/push alerts to verified contacts and campus security.
          </p>

          <div className="mt-auto pt-6 space-y-3">
            <Button
              variant="emergency"
              className="w-full"
              disabled={checking}
              onClick={handleTestTrigger}
            >
              Test Emergency Service Response
            </Button>

            {serviceResponse && (
              <p
                role="alert"
                className="rounded-lg border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-xs leading-relaxed text-[#7F1D24]"
              >
                {serviceResponse}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
