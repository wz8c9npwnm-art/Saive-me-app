import type { AlertSeverity, AlertType, EmergencyAlert, LocationSnapshot } from '../../types/domain';
import type { ServiceResult } from '../backend/apiClient';
import { isSupabaseConfigured } from '../supabase/client';

export interface TriggerEmergencyPayload {
  type: AlertType;
  severity: AlertSeverity;
  note?: string;
  location?: LocationSnapshot | null;
}

/**
 * Emergency dispatch service contract.
 * Intentionally refuses to fabricate successful dispatches while backend
 * database and SMS/push gateways are not connected.
 */
export const emergencyService = {
  isDispatchOperational(): boolean {
    return false;
  },

  async triggerAlert(_payload: TriggerEmergencyPayload): Promise<ServiceResult<EmergencyAlert>> {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Emergency dispatch is not operational in this foundational build. No alert was transmitted and no responder or contact was notified.',
      };
    }

    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      error:
        'Live SMS, push notification, and campus security desk routing must be configured server-side before alerts can be dispatched.',
    };
  },
};
