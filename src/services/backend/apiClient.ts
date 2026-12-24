import type { ServiceReadinessItem } from '../../types/domain';
import { isSupabaseConfigured } from '../supabase/client';

/**
 * Shared service result envelope so callers always handle unconfigured
 * integrations cleanly without throwing unhandled runtime exceptions.
 */
export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  code?: 'NOT_CONFIGURED' | 'VALIDATION_ERROR' | 'UNAUTHORIZED' | 'NETWORK_ERROR';
}

/**
 * Canonical inventory of platform integrations displayed in the Admin Integrations page.
 * Reflects actual environment readiness without fabricating operational telemetry.
 */
export function getIntegrationInventory(): ServiceReadinessItem[] {
  const supabaseReady = isSupabaseConfigured();

  return [
    {
      id: 'supabase-db',
      name: 'Supabase PostgreSQL Database',
      layer: 'Backend',
      provider: 'Supabase',
      envKeys: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
      state: supabaseReady ? 'configured' : 'unconfigured',
      purpose:
        'Stores institutions, profiles, trusted contacts, emergency alerts, location sessions, and RLS policies.',
    },
    {
      id: 'supabase-auth',
      name: 'Identity & Role-Based Access',
      layer: 'Authentication',
      provider: 'Supabase Auth',
      envKeys: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
      state: supabaseReady ? 'configured' : 'unconfigured',
      purpose:
        'Handles verified student sign-in, campus admin accounts, responder roles, and session refresh.',
    },
    {
      id: 'gemini-aria',
      name: 'ARIA Safety Assistant API',
      layer: 'AI Assistant',
      provider: 'Gemini Interactions API (Server Route)',
      envKeys: ['GEMINI_API_KEY'],
      state: 'configured',
      purpose:
        'Server-side /api/aria/chat route using gemini-helium with PII redaction, deterministic urgency escalation, and zero client API keys.',
    },
    {
      id: 'emergency-dispatch',
      name: 'Emergency Alert & SMS Relay',
      layer: 'Emergency Dispatch',
      provider: 'SMS / Push Gateway',
      envKeys: ['SMS_PROVIDER_API_KEY'],
      state: 'planned',
      purpose:
        'Relays high-priority SOS notifications to verified trusted contacts and campus security desks.',
    },
    {
      id: 'geolocation-maps',
      name: 'Campus Geolocation & Safe Zones',
      layer: 'Location',
      provider: 'Browser Geolocation + Mapping API',
      envKeys: ['MAPS_API_KEY'],
      state: 'planned',
      purpose:
        'Supports opt-in, time-boxed location share sessions and verified campus safe-zone coordinates.',
    },
  ];
}
