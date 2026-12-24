import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  ClipboardList,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { useAuth } from '../../contexts/AuthContext';
import { adminService, type AdminOverviewStats } from '../../services/admin/adminService';
import { getIntegrationInventory } from '../../services/backend/apiClient';
import { ROLE_LABELS } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface AdminOverviewPageProps {
  onNavigate: (route: AppRoute) => void;
}

const EMPTY_STATS: AdminOverviewStats = {
  activeIncidents: null,
  totalIncidents: null,
  registeredStudents: null,
  institutions: null,
  error: null,
};

export function AdminOverviewPage({ onNavigate }: AdminOverviewPageProps) {
  const { supabaseConfigured, profile, role } = useAuth();
  const [stats, setStats] = useState<AdminOverviewStats>(EMPTY_STATS);
  const [loading, setLoading] = useState(supabaseConfigured);

  const inventory = getIntegrationInventory();
  const configuredCount = inventory.filter((item) => item.state === 'configured').length;

  const loadStats = useCallback(async () => {
    if (!supabaseConfigured) {
      setStats(EMPTY_STATS);
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await adminService.fetchOverviewStats();
    setStats(result);
    setLoading(false);
  }, [supabaseConfigured]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const scopeDescription =
    role === 'super_admin'
      ? 'Platform-wide scope across all onboarded institutions.'
      : profile?.institutionName
        ? `Scoped strictly to ${profile.institutionName}.`
        : 'University-level isolation enforced by database Row Level Security.';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Administration Overview
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            {role ? `${ROLE_LABELS[role]} · ` : ''}
            {scopeDescription}
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          disabled={loading}
          onClick={loadStats}
          className="self-start sm:self-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </Button>
      </div>

      {!supabaseConfigured && (
        <IntegrationNotice
          title="No live backend data loaded"
          description="Operational statistics, incident queues, and student directories remain empty until Supabase is connected and role-based RLS policies are applied. Zero sample metrics are fabricated."
        />
      )}

      {stats.error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
        >
          {stats.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Active Incidents',
            value: stats.activeIncidents !== null ? String(stats.activeIncidents) : '—',
            note: supabaseConfigured ? 'Triggered / acknowledged / responding' : 'Awaiting Supabase',
          },
          {
            label: 'Total Incidents',
            value: stats.totalIncidents !== null ? String(stats.totalIncidents) : '—',
            note: supabaseConfigured ? 'Authorised database scope' : 'Awaiting Supabase',
          },
          {
            label: 'Registered Students',
            value: stats.registeredStudents !== null ? String(stats.registeredStudents) : '—',
            note:
              role === 'responder'
                ? 'Restricted to administrators'
                : supabaseConfigured
                  ? 'Verified backend count'
                  : 'Awaiting Supabase',
          },
          {
            label: 'Configured Integrations',
            value: `${configuredCount} / ${inventory.length}`,
            note: 'Checked from runtime env',
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#64748B]">{metric.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#17233A] tabular-nums">
              {loading ? '…' : metric.value}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">{metric.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[
          {
            icon: Activity,
            title: 'Active Monitoring',
            route: '/admin/monitoring' as AppRoute,
            desc: 'Live stream of triggered, acknowledged, and responding emergency incidents in your authorised scope.',
            emergency: true,
          },
          {
            icon: MapPin,
            title: 'Emergency Location Map',
            route: '/admin/map' as AppRoute,
            desc: 'Active alert coordinates only. Private student share sessions are never exposed to administrators.',
            emergency: true,
          },
          {
            icon: Bell,
            title: 'Incident Management',
            route: '/admin/incidents' as AppRoute,
            desc: 'Filter incidents, assign acknowledgements, and record resolution outcomes with audit logging.',
          },
          {
            icon: Users,
            title: 'Registered Students',
            route: '/admin/students' as AppRoute,
            desc: 'Campus-isolated student directory available to university administrators and super administrators.',
          },
          {
            icon: Building2,
            title: 'Universities',
            route: '/admin/universities' as AppRoute,
            desc: 'Manage onboarded Nigerian tertiary institutions, emergency phone lines, and campus records.',
          },
          {
            icon: ClipboardList,
            title: 'Audit Logs',
            route: '/admin/audit-logs' as AppRoute,
            desc: 'Append-only operational trail covering incident transitions and super-admin role changes.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.route}
              className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                  item.emergency
                    ? 'bg-[#FFF5F5] text-[#E53945]'
                    : 'bg-[#EAF2FF] text-[#185ADB]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-[#17233A]">
                {item.title}
              </h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#4B5B73]">
                {item.desc}
              </p>
              <div className="mt-5">
                <Button
                  size="sm"
                  variant={item.emergency ? 'emergency' : 'secondary'}
                  onClick={() => onNavigate(item.route)}
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {role === 'responder' && (
        <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 text-sm text-[#4B5B73]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#185ADB]" aria-hidden="true" />
          <p>
            Signed in as <span className="font-semibold text-[#17233A]">Authorised Security Personnel</span>. Access is focused strictly on active incident monitoring, emergency location map, and resolution workflows for your assigned university.
          </p>
        </div>
      )}
    </div>
  );
}
