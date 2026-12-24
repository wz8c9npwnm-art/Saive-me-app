/**
 * Core domain models for sAIve me.
 * Shared across the public website, student portal, admin portal, and service layer.
 */

export type UserRole = 'student' | 'responder' | 'campus_admin' | 'super_admin';

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  responder: 'Security Personnel',
  campus_admin: 'University Administrator',
  super_admin: 'Super Administrator',
};

export const ADMIN_PORTAL_ROLES: ReadonlyArray<UserRole> = [
  'responder',
  'campus_admin',
  'super_admin',
];

export const PRIVACY_POLICY_VERSION = '2026-12-v1';

export type InstitutionType = 'university' | 'polytechnic' | 'college_of_education';

export type AlertStatus =
  | 'draft'
  | 'triggered'
  | 'acknowledged'
  | 'responding'
  | 'resolved'
  | 'cancelled';

export type AlertSeverity = 'low' | 'moderate' | 'high' | 'critical';

export type AlertType =
  | 'sos_immediate'
  | 'unsafe_environment'
  | 'medical_assistance'
  | 'escort_request'
  | 'check_in_missed';

export type IntegrationState = 'unconfigured' | 'planned' | 'configured';

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  type: InstitutionType;
  state: string;
  emergencyPhone: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  institutionId: string | null;
  institutionName: string | null;
  department: string | null;
  matricNumber: string | null;
  faculty: string | null;
  phoneNumber: string | null;
  termsAcceptedAt: string | null;
  privacyPolicyVersion: string | null;
  locationSharingConsent: boolean;
  locationConsentUpdatedAt: string | null;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TrustedContact {
  id: string;
  studentId: string;
  fullName: string;
  relationship: string;
  phoneNumber: string;
  email: string | null;
  priorityOrder: number;
  receivesLocationShare: boolean;
  receivesSosAlerts: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface LocationSnapshot {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  label: string | null;
  recordedAt: string;
}

export interface LocationShareSession {
  id: string;
  studentId: string;
  expiresAt: string;
  isActive: boolean;
  lastLocation: LocationSnapshot | null;
  sharedWithContactIds: string[];
  createdAt: string;
}

export interface EmergencyAlert {
  id: string;
  studentId: string;
  institutionId: string;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  location: LocationSnapshot | null;
  note: string | null;
  acknowledgedBy: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface SafeZone {
  id: string;
  institutionId: string;
  name: string;
  category: 'security_post' | 'health_centre' | 'main_gate' | 'lit_walkway';
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  hoursOfOperation: string;
}

export type AriaUrgencyLevel = 'standard' | 'elevated' | 'urgent';

export interface AriaSuggestedRoute {
  path: string;
  label: string;
  description: string;
}

export interface AriaVerifiedResource {
  id: string;
  label: string;
  value: string;
  href: string;
  note: string;
  verifiedSource: string;
}

export interface AriaConversation {
  id: string;
  studentId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface AriaMessage {
  id: string;
  conversationId: string;
  sender: 'student' | 'aria';
  content: string;
  createdAt: string;
  urgencyLevel?: AriaUrgencyLevel;
  suggestedRoutes?: AriaSuggestedRoute[];
  followUpPrompts?: string[];
  verifiedResources?: AriaVerifiedResource[];
  piiRedacted?: boolean;
  isAiGenerated?: boolean;
  emergencyServicesContacted?: boolean;
  error?: boolean;
}

export interface AriaChatResponse {
  reply: string;
  urgencyLevel: AriaUrgencyLevel;
  suggestedRoutes: AriaSuggestedRoute[];
  followUpPrompts: string[];
  verifiedResources: AriaVerifiedResource[];
  piiRedacted: boolean;
  isAiGenerated: boolean;
  emergencyServicesContacted: boolean;
  generatedAt: string;
  authMode: 'verified_session' | 'preview_unconfigured';
}

export interface AriaHealthStatus {
  available: boolean;
  provider: string;
  model: string;
  authRequired: boolean;
  voiceMode: string;
  persistenceMode: 'supabase' | 'session_memory';
}

export interface ServiceReadinessItem {
  id: string;
  name: string;
  layer: 'Backend' | 'Authentication' | 'AI Assistant' | 'Emergency Dispatch' | 'Location';
  provider: string;
  envKeys: string[];
  state: IntegrationState;
  purpose: string;
}
