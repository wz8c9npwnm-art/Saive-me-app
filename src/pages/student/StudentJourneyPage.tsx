import { useState } from 'react';
import { Route, Clock } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface StudentJourneyPageProps {
  onNavigate: (route: AppRoute) => void;
}

const PRE_TRIP_CHECKLIST = [
  'Confirm your phone battery is charged before leaving campus.',
  'Stick to well-lit main campus walkways and staffed gates after dark.',
  'Let a trusted roommate or family member know your expected arrival time.',
  'Save your campus security desk number directly in your phone contacts.',
];

export function StudentJourneyPage({ onNavigate }: StudentJourneyPageProps) {
  const { supabaseConfigured, profile } = useAuth();
  const [destination, setDestination] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [checkedItems, setCheckedItems] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    );
  };

  const handleStartPreview = () => {
    setFeedback(null);
    if (!destination.trim()) {
      setFeedback('Enter a destination or hostel block to validate your journey plan.');
      return;
    }
    if (!profile?.locationSharingConsent) {
      setFeedback(
        'Location-sharing consent is not enabled yet. Grant optional consent in Account Settings before starting live journey tracking.'
      );
      return;
    }
    setFeedback(
      'Journey scheduling and missed-check-in alerts require server-side timers and notification relays, which are not connected yet.'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Safe Journey
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Planned time-boxed check-in workflow for evening walks and campus commutes.
        </p>
      </div>

      <IntegrationNotice
        title={
          supabaseConfigured
            ? 'Automated check-in relays are not yet active'
            : 'Safe Journey backend is not connected'
        }
        description="Automated missed-arrival notifications require backend scheduling and SMS/push gateways. No contact is notified from this preview."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <Route className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#17233A]">
                Plan a check-in window
              </h2>
              <p className="text-xs text-[#64748B]">
                Prepare destination and arrival duration details
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="journey-destination"
                className="block text-sm font-medium text-[#17233A]"
              >
                Destination
              </label>
              <input
                id="journey-destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Main Hostel Block, Library Annex, Campus Gate"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="journey-duration"
                className="block text-sm font-medium text-[#17233A]"
              >
                Expected travel window
              </label>
              <select
                id="journey-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>
          </div>

          {feedback && (
            <p
              role="status"
              className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-4 py-3 text-xs leading-relaxed text-[#17233A]"
            >
              {feedback}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleStartPreview}>
              <Clock className="h-4 w-4" aria-hidden="true" />
              Check Journey Readiness
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('/student/settings')}>
              Privacy &amp; Consent Settings
            </Button>
          </div>
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-[#17233A]">
            Pre-journey safety checklist
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Practical steps you can use right now before moving across campus.
          </p>
          <ul className="mt-4 space-y-3">
            {PRE_TRIP_CHECKLIST.map((tip, index) => {
              const checked = checkedItems.includes(index);
              return (
                <li key={tip}>
                  <label className="flex items-start gap-3 text-sm leading-relaxed text-[#17233A]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(index)}
                      className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#185ADB] focus:ring-[#185ADB]"
                    />
                    <span className={checked ? 'text-[#64748B] line-through' : ''}>
                      {tip}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
