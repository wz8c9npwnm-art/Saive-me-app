import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldOff, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/admin/adminService';
import type { UserProfile } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function AdminStudentsPage() {
  const { role } = useAuth();
  const configured = adminService.isConfigured();
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const restricted = role === 'responder';

  const loadStudents = useCallback(async () => {
    if (!configured || restricted) {
      setStudents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchRegisteredStudents();
    if (!res.ok) {
      setError(res.error ?? 'Unable to load student records.');
    } else {
      setStudents(res.data ?? []);
    }
    setLoading(false);
  }, [configured, restricted]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  if (restricted) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Registered Student Management
        </h1>
        <EmptyBlueprintState
          icon={ShieldOff}
          title="Restricted to administrators"
          description="Authorised university security personnel do not have access to the general student directory. This restriction is enforced by Supabase Row Level Security."
        />
      </div>
    );
  }

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.department ?? '').toLowerCase().includes(q) ||
      (s.institutionName ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Registered Student Management
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            {role === 'super_admin'
              ? 'Student accounts across all institutions.'
              : 'University-scoped student accounts enforced by database RLS. Location data is never listed here.'}
          </p>
        </div>

        <Button size="sm" variant="secondary" disabled={loading} onClick={loadStudents}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Student directory requires Supabase"
          description="Live student records appear once VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured and RLS policies are active."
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

      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, or department..."
          aria-label="Search registered students"
          className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2 pl-9 pr-3.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
      ) : filtered.length === 0 ? (
        <EmptyBlueprintState
          icon={Users}
          title="No student records loaded"
          description="Only registered student accounts inside your authorised institution boundary appear here. Passwords and private location sessions are never exposed."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Institution</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Location Consent</th>
                <th className="px-5 py-3.5">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((student) => (
                <tr key={student.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#17233A]">{student.fullName}</p>
                    <p className="text-xs text-[#64748B]">{student.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#4B5B73]">
                    {student.institutionName || 'Unassigned'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#4B5B73]">
                    {student.department || '—'}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#17233A]">
                    {student.locationSharingConsent ? 'Opted in' : 'Not granted'}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
