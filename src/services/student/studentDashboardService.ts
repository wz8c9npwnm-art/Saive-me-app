import { getSupabaseClient, isSupabaseConfigured } from '../supabase/client';
import type {
  AlertSeverity,
  AlertStatus,
  AlertType,
  EmergencyAlert,
  LocationShareSession,
  TrustedContact,
} from '../../types/domain';

export interface StudentDashboardData {
  trustedContacts: TrustedContact[];
  activeLocationSession: LocationShareSession | null;
  recentAlerts: EmergencyAlert[];
}

export interface DashboardLoadResult {
  connected: boolean;
  data: StudentDashboardData;
  error: string | null;
}

const EMPTY_DATA: StudentDashboardData = {
  trustedContacts: [],
  activeLocationSession: null,
  recentAlerts: [],
};

/**
 * Fetches live student dashboard records directly from Supabase PostgreSQL.
 * Strictly returns empty arrays when Supabase is unconfigured or unauthenticated;
 * never fabricates alerts, contacts, or statistics.
 */
export async function fetchStudentDashboardData(
  userId: string | null
): Promise<DashboardLoadResult> {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      data: EMPTY_DATA,
      error: null,
    };
  }

  const client = getSupabaseClient();
  if (!client || !userId) {
    return {
      connected: true,
      data: EMPTY_DATA,
      error: null,
    };
  }

  try {
    const nowIso = new Date().toISOString();

    const [contactsRes, locationRes, alertsRes] = await Promise.all([
      client
        .from('trusted_contacts')
        .select(
          'id, student_id, full_name, relationship, phone_number, email, priority_order, receives_location_share, receives_sos_alerts, is_verified, created_at'
        )
        .eq('student_id', userId)
        .order('priority_order', { ascending: true })
        .limit(5),

      client
        .from('location_share_sessions')
        .select(
          'id, student_id, expires_at, is_active, last_latitude, last_longitude, last_recorded_at, created_at'
        )
        .eq('student_id', userId)
        .eq('is_active', true)
        .gt('expires_at', nowIso)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),

      client
        .from('emergency_alerts')
        .select(
          'id, student_id, institution_id, alert_type, severity, status, latitude, longitude, accuracy_meters, note, acknowledged_by, resolved_at, created_at'
        )
        .eq('student_id', userId)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    if (contactsRes.error || locationRes.error || alertsRes.error) {
      return {
        connected: true,
        data: EMPTY_DATA,
        error:
          'Unable to load some dashboard records from Supabase. Verify your connection and try again.',
      };
    }

    const trustedContacts: TrustedContact[] = (contactsRes.data ?? []).map((row) => ({
      id: row.id,
      studentId: row.student_id,
      fullName: row.full_name,
      relationship: row.relationship,
      phoneNumber: row.phone_number,
      email: row.email,
      priorityOrder: row.priority_order,
      receivesLocationShare: row.receives_location_share,
      receivesSosAlerts: row.receives_sos_alerts,
      isVerified: row.is_verified,
      createdAt: row.created_at,
    }));

    const activeLocationSession: LocationShareSession | null = locationRes.data
      ? {
          id: locationRes.data.id,
          studentId: locationRes.data.student_id,
          expiresAt: locationRes.data.expires_at,
          isActive: locationRes.data.is_active,
          lastLocation:
            locationRes.data.last_latitude !== null &&
            locationRes.data.last_longitude !== null &&
            locationRes.data.last_recorded_at
              ? {
                  latitude: locationRes.data.last_latitude,
                  longitude: locationRes.data.last_longitude,
                  accuracyMeters: null,
                  label: null,
                  recordedAt: locationRes.data.last_recorded_at,
                }
              : null,
          sharedWithContactIds: [],
          createdAt: locationRes.data.created_at,
        }
      : null;

    const recentAlerts: EmergencyAlert[] = (alertsRes.data ?? []).map((row) => ({
      id: row.id,
      studentId: row.student_id,
      institutionId: row.institution_id,
      type: row.alert_type as AlertType,
      severity: row.severity as AlertSeverity,
      status: row.status as AlertStatus,
      location:
        row.latitude !== null && row.longitude !== null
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
    }));

    return {
      connected: true,
      data: {
        trustedContacts,
        activeLocationSession,
        recentAlerts,
      },
      error: null,
    };
  } catch {
    return {
      connected: true,
      data: EMPTY_DATA,
      error:
        'A network issue prevented loading your safety dashboard. Please retry.',
    };
  }
}

export const ALERT_TYPE_LABELS: Record<AlertType, string> = {
  sos_immediate: 'Immediate SOS',
  unsafe_environment: 'Unsafe Environment',
  medical_assistance: 'Medical Assistance',
  escort_request: 'Safety Escort',
  check_in_missed: 'Missed Check-In',
};

export const ALERT_STATUS_LABELS: Record<AlertStatus, string> = {
  draft: 'Draft',
  triggered: 'Triggered',
  acknowledged: 'Acknowledged',
  responding: 'Responding',
  resolved: 'Resolved',
  cancelled: 'Cancelled',
};
