import { getSupabaseClient, isSupabaseConfigured } from '../supabase/client';
import type {
  AlertSeverity,
  AlertStatus,
  AlertType,
  EmergencyAlert,
  Institution,
  InstitutionType,
  UserProfile,
  UserRole,
} from '../../types/domain';
import type { ServiceResult } from '../backend/apiClient';

export interface SafetyResource {
  id: string;
  institutionId: string | null;
  title: string;
  category: 'hotline' | 'guide' | 'health_support' | 'security_desk' | 'policy';
  summary: string;
  contactValue: string | null;
  isPublished: boolean;
  createdAt: string;
}

export interface NotificationDeliveryRecord {
  id: string;
  alertId: string | null;
  institutionId: string | null;
  channel: 'sms' | 'push' | 'email';
  recipientRole: string;
  recipientMasked: string;
  deliveryStatus: 'queued' | 'sent' | 'delivered' | 'failed';
  providerReference: string | null;
  errorSummary: string | null;
  createdAt: string;
}

export interface ActiveEmergencyLocation {
  id: string;
  institutionId: string;
  alertType: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  note: string | null;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actorRole: string | null;
  institutionId: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  summary: string;
  createdAt: string;
}

export interface RoleAuditEntry {
  id: string;
  targetUserId: string;
  changedBy: string | null;
  previousRole: string;
  newRole: string;
  createdAt: string;
}

export interface AdminOverviewStats {
  activeIncidents: number | null;
  totalIncidents: number | null;
  registeredStudents: number | null;
  institutions: number | null;
  error: string | null;
}

/**
 * Authoritative Supabase Admin service.
 * Every query is enforced on the backend by PostgreSQL Row Level Security (schema.sql).
 * Never returns fabricated counts, mock alerts, or unauthorised student coordinates.
 */
export const adminService = {
  async fetchOverviewStats(): Promise<AdminOverviewStats> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        activeIncidents: null,
        totalIncidents: null,
        registeredStudents: null,
        institutions: null,
        error: null,
      };
    }

    try {
      const [activeRes, totalRes, studentsRes, instRes] = await Promise.all([
        client
          .from('emergency_alerts')
          .select('id', { count: 'exact', head: true })
          .in('status', ['triggered', 'acknowledged', 'responding']),
        client
          .from('emergency_alerts')
          .select('id', { count: 'exact', head: true }),
        client
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'student'),
        client
          .from('institutions')
          .select('id', { count: 'exact', head: true }),
      ]);

      return {
        activeIncidents: activeRes.error ? null : (activeRes.count ?? 0),
        totalIncidents: totalRes.error ? null : (totalRes.count ?? 0),
        registeredStudents: studentsRes.error ? null : (studentsRes.count ?? 0),
        institutions: instRes.error ? null : (instRes.count ?? 0),
        error:
          activeRes.error && totalRes.error
            ? 'Unable to read operational counts from Supabase. Verify your role policies.'
            : null,
      };
    } catch {
      return {
        activeIncidents: null,
        totalIncidents: null,
        registeredStudents: null,
        institutions: null,
        error: 'Network error while fetching dashboard statistics.',
      };
    }
  },

  async fetchIncidents(statusFilter?: AlertStatus | 'all' | 'active'): Promise<ServiceResult<EmergencyAlert[]>> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: true, data: [] };
    }

    try {
      let query = client
        .from('emergency_alerts')
        .select(
          'id, student_id, institution_id, alert_type, severity, status, latitude, longitude, accuracy_meters, note, acknowledged_by, resolved_at, created_at'
        )
        .order('created_at', { ascending: false })
        .limit(100);

      if (statusFilter === 'active') {
        query = query.in('status', ['triggered', 'acknowledged', 'responding']);
      } else if (statusFilter && statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) {
        return { ok: false, error: 'Unable to load emergency incidents from Supabase.' };
      }

      return {
        ok: true,
        data: (data ?? []).map((row) => ({
          id: row.id,
          studentId: row.student_id,
          institutionId: row.institution_id,
          type: row.alert_type as AlertType,
          severity: row.severity as AlertSeverity,
          status: row.status as AlertStatus,
          // Strictly omit coordinates unless alert is currently active.
          location:
            ['triggered', 'acknowledged', 'responding'].includes(row.status) &&
            row.latitude !== null &&
            row.longitude !== null
              ? {
                  latitude: row.latitude,
                  longitude: row.longitude,
                  accuracyMeters: row.accuracy_meters,
                  label: null,
                  recordedAt: row.created_at,
                }
              : null,
          note: row.note,
          acknowledgedBy: row.acknowledged_by,
          resolvedAt: row.resolved_at,
          createdAt: row.created_at,
        })),
      };
    } catch {
      return { ok: false, error: 'Network issue while loading incidents.' };
    }
  },

  async updateIncidentStatus(
    alertId: string,
    nextStatus: AlertStatus,
    resolutionNote?: string
  ): Promise<ServiceResult<null>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'Connect Supabase to update emergency incident statuses.',
      };
    }

    const { error } = await client
      .from('emergency_alerts')
      .update({
        status: nextStatus,
        resolution_note: resolutionNote?.trim() || null,
      })
      .eq('id', alertId);

    if (error) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Unable to update incident status. Verify your role and institution access.',
      };
    }

    return { ok: true, data: null };
  },

  async fetchActiveEmergencyLocations(): Promise<ServiceResult<ActiveEmergencyLocation[]>> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: true, data: [] };
    }

    try {
      const { data, error } = await client
        .from('active_emergency_locations')
        .select(
          'id, institution_id, alert_type, severity, status, latitude, longitude, accuracy_meters, note, created_at'
        )
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        return {
          ok: false,
          error: 'Unable to load active emergency coordinates. Verify RLS policies.',
        };
      }

      return {
        ok: true,
        data: (data ?? []).map((row) => ({
          id: row.id,
          institutionId: row.institution_id,
          alertType: row.alert_type as AlertType,
          severity: row.severity as AlertSeverity,
          status: row.status as AlertStatus,
          latitude: row.latitude,
          longitude: row.longitude,
          accuracyMeters: row.accuracy_meters,
          note: row.note,
          createdAt: row.created_at,
        })),
      };
    } catch {
      return { ok: false, error: 'Network error while reading active coordinates.' };
    }
  },

  async fetchRegisteredStudents(): Promise<ServiceResult<UserProfile[]>> {
    const client = getSupabaseClient();
    if (!client) return { ok: true, data: [] };

    try {
      const { data, error } = await client
        .from('profiles')
        .select(
          'id, email, full_name, role, institution_id, institution_name, department, matric_number, faculty, phone_number, terms_accepted_at, privacy_policy_version, location_sharing_consent, location_consent_updated_at, onboarding_completed, created_at, updated_at'
        )
        .eq('role', 'student')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        return {
          ok: false,
          error: 'Access denied or unable to load student directory.',
        };
      }

      return {
        ok: true,
        data: (data ?? []).map((row) => ({
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          role: row.role as UserRole,
          institutionId: row.institution_id,
          institutionName: row.institution_name,
          department: row.department,
          matricNumber: row.matric_number,
          faculty: row.faculty,
          phoneNumber: row.phone_number,
          termsAcceptedAt: row.terms_accepted_at,
          privacyPolicyVersion: row.privacy_policy_version,
          locationSharingConsent: row.location_sharing_consent,
          locationConsentUpdatedAt: row.location_consent_updated_at,
          onboardingCompleted: row.onboarding_completed,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })),
      };
    } catch {
      return { ok: false, error: 'Network error loading student directory.' };
    }
  },

  async fetchInstitutions(): Promise<ServiceResult<Institution[]>> {
    const client = getSupabaseClient();
    if (!client) return { ok: true, data: [] };

    try {
      const { data, error } = await client
        .from('institutions')
        .select('id, name, short_name, institution_type, state, emergency_phone, is_active, created_at')
        .order('name', { ascending: true });

      if (error) {
        return { ok: false, error: 'Unable to load universities from Supabase.' };
      }

      return {
        ok: true,
        data: (data ?? []).map((row) => ({
          id: row.id,
          name: row.name,
          shortName: row.short_name,
          type: row.institution_type as InstitutionType,
          state: row.state,
          emergencyPhone: row.emergency_phone,
          isActive: row.is_active,
          createdAt: row.created_at,
        })),
      };
    } catch {
      return { ok: false, error: 'Network error loading universities.' };
    }
  },

  async createInstitution(payload: {
    name: string;
    shortName: string;
    type: InstitutionType;
    state: string;
    emergencyPhone?: string;
  }): Promise<ServiceResult<null>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'Connect Supabase to register tertiary institutions.',
      };
    }

    const { error } = await client.from('institutions').insert({
      name: payload.name.trim(),
      short_name: payload.shortName.trim().toUpperCase(),
      institution_type: payload.type,
      state: payload.state.trim(),
      emergency_phone: payload.emergencyPhone?.trim() || null,
      is_active: true,
    });

    if (error) {
      return {
        ok: false,
        error: 'Unable to create institution. Only super administrators may add universities.',
      };
    }

    return { ok: true, data: null };
  },

  async fetchSafetyResources(): Promise<ServiceResult<SafetyResource[]>> {
    const client = getSupabaseClient();
    if (!client) return { ok: true, data: [] };

    try {
      const { data, error } = await client
        .from('safety_resources')
        .select('id, institution_id, title, category, summary, contact_value, is_published, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        return { ok: false, error: 'Unable to load safety resources.' };
      }

      return {
        ok: true,
        data: (data ?? []).map((row) => ({
          id: row.id,
          institutionId: row.institution_id,
          title: row.title,
          category: row.category,
          summary: row.summary,
          contactValue: row.contact_value,
          isPublished: row.is_published,
          createdAt: row.created_at,
        })),
      };
    } catch {
      return { ok: false, error: 'Network error loading safety resources.' };
    }
  },

  async createSafetyResource(payload: {
    institutionId: string | null;
    title: string;
    category: SafetyResource['category'];
    summary: string;
    contactValue?: string;
    createdBy?: string;
  }): Promise<ServiceResult<null>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'Connect Supabase to publish campus safety resources.',
      };
    }

    const { error } = await client.from('safety_resources').insert({
      institution_id: payload.institutionId,
      title: payload.title.trim(),
      category: payload.category,
      summary: payload.summary.trim(),
      contact_value: payload.contactValue?.trim() || null,
      created_by: payload.createdBy ?? null,
      is_published: true,
    });

    if (error) {
      return {
        ok: false,
        error: 'Unable to save safety resource. Verify administrator permissions.',
      };
    }

    return { ok: true, data: null };
  },

  async fetchNotificationDeliveries(): Promise<ServiceResult<NotificationDeliveryRecord[]>> {
    const client = getSupabaseClient();
    if (!client) return { ok: true, data: [] };

    try {
      const { data, error } = await client
        .from('notification_deliveries')
        .select(
          'id, alert_id, institution_id, channel, recipient_role, recipient_masked, delivery_status, provider_reference, error_summary, created_at'
        )
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        return {
          ok: false,
          error: 'Unable to load notification delivery records.',
        };
      }

      return {
        ok: true,
        data: (data ?? []).map((row) => ({
          id: row.id,
          alertId: row.alert_id,
          institutionId: row.institution_id,
          channel: row.channel,
          recipientRole: row.recipient_role,
          recipientMasked: row.recipient_masked,
          deliveryStatus: row.delivery_status,
          providerReference: row.provider_reference,
          errorSummary: row.error_summary,
          createdAt: row.created_at,
        })),
      };
    } catch {
      return { ok: false, error: 'Network error loading delivery records.' };
    }
  },

  async fetchAuditLogs(): Promise<ServiceResult<{ adminLogs: AuditLogEntry[]; roleLogs: RoleAuditEntry[] }>> {
    const client = getSupabaseClient();
    if (!client) return { ok: true, data: { adminLogs: [], roleLogs: [] } };

    try {
      const [adminRes, roleRes] = await Promise.all([
        client
          .from('admin_audit_log')
          .select('id, actor_id, actor_role, institution_id, action, target_type, target_id, summary, created_at')
          .order('created_at', { ascending: false })
          .limit(100),
        client
          .from('role_audit_log')
          .select('id, target_user_id, changed_by, previous_role, new_role, created_at')
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      return {
        ok: true,
        data: {
          adminLogs: (adminRes.data ?? []).map((row) => ({
            id: row.id,
            actorId: row.actor_id,
            actorRole: row.actor_role,
            institutionId: row.institution_id,
            action: row.action,
            targetType: row.target_type,
            targetId: row.target_id,
            summary: row.summary,
            createdAt: row.created_at,
          })),
          roleLogs: (roleRes.data ?? []).map((row) => ({
            id: row.id,
            targetUserId: row.target_user_id,
            changedBy: row.changed_by,
            previousRole: row.previous_role,
            newRole: row.new_role,
            createdAt: row.created_at,
          })),
        },
      };
    } catch {
      return { ok: false, error: 'Unable to read audit logs.' };
    }
  },

  async fetchManagedProfiles(): Promise<ServiceResult<UserProfile[]>> {
    const client = getSupabaseClient();
    if (!client) return { ok: true, data: [] };

    try {
      const { data, error } = await client
        .from('profiles')
        .select(
          'id, email, full_name, role, institution_id, institution_name, department, matric_number, faculty, phone_number, terms_accepted_at, privacy_policy_version, location_sharing_consent, location_consent_updated_at, onboarding_completed, created_at, updated_at'
        )
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        return { ok: false, error: 'Unable to load account directory.' };
      }

      return {
        ok: true,
        data: (data ?? []).map((row) => ({
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          role: row.role as UserRole,
          institutionId: row.institution_id,
          institutionName: row.institution_name,
          department: row.department,
          matricNumber: row.matric_number,
          faculty: row.faculty,
          phoneNumber: row.phone_number,
          termsAcceptedAt: row.terms_accepted_at,
          privacyPolicyVersion: row.privacy_policy_version,
          locationSharingConsent: row.location_sharing_consent,
          locationConsentUpdatedAt: row.location_consent_updated_at,
          onboardingCompleted: row.onboarding_completed,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })),
      };
    } catch {
      return { ok: false, error: 'Network error loading accounts.' };
    }
  },

  async updateUserRole(
    targetUserId: string,
    nextRole: UserRole
  ): Promise<ServiceResult<null>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'Connect Supabase to update account roles.',
      };
    }

    const { error } = await client
      .from('profiles')
      .update({ role: nextRole })
      .eq('id', targetUserId);

    if (error) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Role updates are restricted exclusively to super administrators.',
      };
    }

    return { ok: true, data: null };
  },

  isConfigured(): boolean {
    return isSupabaseConfigured();
  },
};
