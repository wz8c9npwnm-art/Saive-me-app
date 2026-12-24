import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  adminService,
  type SafetyResource,
} from '../../services/admin/adminService';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

const CATEGORY_LABELS: Record<SafetyResource['category'], string> = {
  hotline: 'Emergency Hotline',
  guide: 'Safety Guide',
  health_support: 'Health Support',
  security_desk: 'Security Desk',
  policy: 'Campus Policy',
};

export function AdminResourcesPage() {
  const { role, profile, user } = useAuth();
  const configured = adminService.isConfigured();
  const [resources, setResources] = useState<SafetyResource[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SafetyResource['category']>('hotline');
  const [summary, setSummary] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const canManage = role === 'super_admin' || role === 'campus_admin';

  const loadResources = useCallback(async () => {
    if (!configured) {
      setResources([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchSafetyResources();
    if (!res.ok) {
      setError(res.error ?? 'Unable to load safety resources.');
    } else {
      setResources(res.data ?? []);
    }
    setLoading(false);
  }, [configured]);

  useEffect(() => {
    void loadResources();
  }, [loadResources]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!title.trim() || !summary.trim()) {
      setMessage('Enter a title and summary for the safety resource.');
      return;
    }

    setSaving(true);
    const res = await adminService.createSafetyResource({
      institutionId: role === 'super_admin' ? null : (profile?.institutionId ?? null),
      title,
      category,
      summary,
      contactValue,
      createdBy: user?.id,
    });
    setSaving(false);

    if (!res.ok) {
      setMessage(res.error ?? 'Unable to publish resource.');
      return;
    }

    setTitle('');
    setSummary('');
    setContactValue('');
    setMessage('Safety resource saved.');
    await loadResources();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Safety Resource Management
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Publish verified campus hotlines, security desk contacts, health services, and student guides.
          </p>
        </div>

        <Button size="sm" variant="secondary" disabled={loading} onClick={loadResources}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Safety resources table not connected"
          description="Connect Supabase to publish and edit resources stored in public.safety_resources."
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
        <div className={canManage ? 'lg:col-span-7' : 'lg:col-span-12'}>
          {loading ? (
            <div className="h-56 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
          ) : resources.length === 0 ? (
            <EmptyBlueprintState
              icon={BookOpen}
              title="No published resources yet"
              description="University administrators and super administrators can publish official campus emergency contacts and safety guides here."
            />
          ) : (
            <div className="space-y-3">
              {resources.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-5"
                >
                  <p className="text-xs font-medium text-[#185ADB]">
                    {CATEGORY_LABELS[item.category]}
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-[#17233A]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
                    {item.summary}
                  </p>
                  {item.contactValue && (
                    <p className="mt-2 font-mono text-xs text-[#17233A]">
                      {item.contactValue}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        {canManage && (
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
            <h2 className="text-base font-semibold text-[#17233A]">
              Publish safety resource
            </h2>
            <form onSubmit={handleAdd} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#17233A]">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17233A]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SafetyResource['category'])}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                >
                  <option value="hotline">Emergency Hotline</option>
                  <option value="security_desk">Security Desk</option>
                  <option value="health_support">Health Support</option>
                  <option value="guide">Safety Guide</option>
                  <option value="policy">Campus Policy</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17233A]">
                  Phone number or link (optional)
                </label>
                <input
                  type="text"
                  value={contactValue}
                  onChange={(e) => setContactValue(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17233A]">Summary</label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                />
              </div>
              {message && (
                <p role="status" className="text-xs text-[#17233A]">
                  {message}
                </p>
              )}
              <Button type="submit" size="sm" disabled={saving || !configured} className="w-full">
                {saving ? 'Saving…' : 'Publish Resource'}
              </Button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
