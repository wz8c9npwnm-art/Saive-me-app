import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Building2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/admin/adminService';
import type { Institution, InstitutionType } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

const TYPE_LABELS: Record<InstitutionType, string> = {
  university: 'University',
  polytechnic: 'Polytechnic',
  college_of_education: 'College of Education',
};

export function AdminCampusesPage() {
  const { role } = useAuth();
  const configured = adminService.isConfigured();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [stateName, setStateName] = useState('');
  const [type, setType] = useState<InstitutionType>('university');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  const canCreate = role === 'super_admin';

  const loadInstitutions = useCallback(async () => {
    if (!configured) {
      setInstitutions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchInstitutions();
    if (!res.ok) {
      setError(res.error ?? 'Unable to load institutions.');
    } else {
      setInstitutions(res.data ?? []);
    }
    setLoading(false);
  }, [configured]);

  useEffect(() => {
    void loadInstitutions();
  }, [loadInstitutions]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormMessage(null);

    if (!name.trim() || !shortName.trim() || !stateName.trim()) {
      setFormMessage('Enter institution name, short code, and state.');
      return;
    }

    setSaving(true);
    const res = await adminService.createInstitution({
      name,
      shortName,
      type,
      state: stateName,
      emergencyPhone,
    });
    setSaving(false);

    if (!res.ok) {
      setFormMessage(res.error ?? 'Unable to register institution.');
      return;
    }

    setName('');
    setShortName('');
    setStateName('');
    setEmergencyPhone('');
    setFormMessage('Institution registered successfully.');
    await loadInstitutions();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            University Management
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Directory of onboarded Nigerian tertiary institutions and official emergency lines.
          </p>
        </div>

        <Button size="sm" variant="secondary" disabled={loading} onClick={loadInstitutions}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Institution directory not connected"
          description="Connect Supabase to manage tertiary institutions. Super administrators can onboard institutions; university administrators remain scoped to their assigned campus."
        />
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={canCreate ? 'lg:col-span-7' : 'lg:col-span-12'}>
          {loading ? (
            <div className="h-56 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
          ) : institutions.length === 0 ? (
            <EmptyBlueprintState
              icon={Building2}
              title="No institutions onboarded"
              description="No fictional universities are listed. Onboarded campuses will appear here from public.institutions once created by a super administrator."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
                  <tr>
                    <th className="px-5 py-3.5">Institution</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">State</th>
                    <th className="px-5 py-3.5">Emergency Line</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {institutions.map((inst) => (
                    <tr key={inst.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#17233A]">{inst.name}</p>
                        <p className="font-mono text-xs text-[#64748B]">{inst.shortName}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5B73]">
                        {TYPE_LABELS[inst.type]}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5B73]">{inst.state}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#17233A] tabular-nums">
                        {inst.emergencyPhone || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {canCreate && (
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
            <h2 className="text-base font-semibold text-[#17233A]">
              Add tertiary institution
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Super administrator action enforced by RLS.
            </p>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#17233A]">
                  Institution name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#17233A]">
                    Short code
                  </label>
                  <input
                    type="text"
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    placeholder="e.g. UNILAG"
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#17233A]">
                    State
                  </label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g. Lagos"
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#17233A]">
                    Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as InstitutionType)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                  >
                    <option value="university">University</option>
                    <option value="polytechnic">Polytechnic</option>
                    <option value="college_of_education">College of Education</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#17233A]">
                    Emergency phone
                  </label>
                  <input
                    type="tel"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                  />
                </div>
              </div>
              {formMessage && (
                <p role="status" className="text-xs text-[#17233A]">
                  {formMessage}
                </p>
              )}
              <Button type="submit" size="sm" disabled={saving || !configured} className="w-full">
                {saving ? 'Saving…' : 'Register Institution'}
              </Button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
