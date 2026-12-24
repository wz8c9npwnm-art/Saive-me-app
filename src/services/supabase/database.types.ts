/**
 * TypeScript schema definition mirroring /src/services/supabase/schema.sql.
 * Regenerate with `npx supabase gen types typescript` once the Supabase project is live.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      institutions: {
        Row: {
          id: string;
          name: string;
          short_name: string;
          institution_type: 'university' | 'polytechnic' | 'college_of_education';
          state: string;
          emergency_phone: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          short_name: string;
          institution_type: 'university' | 'polytechnic' | 'college_of_education';
          state: string;
          emergency_phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['institutions']['Insert']>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: 'student' | 'responder' | 'campus_admin' | 'super_admin';
          institution_id: string | null;
          institution_name: string | null;
          department: string | null;
          matric_number: string | null;
          faculty: string | null;
          phone_number: string | null;
          terms_accepted_at: string | null;
          privacy_policy_version: string | null;
          location_sharing_consent: boolean;
          location_consent_updated_at: string | null;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: 'student' | 'responder' | 'campus_admin' | 'super_admin';
          institution_id?: string | null;
          institution_name?: string | null;
          department?: string | null;
          matric_number?: string | null;
          faculty?: string | null;
          phone_number?: string | null;
          terms_accepted_at?: string | null;
          privacy_policy_version?: string | null;
          location_sharing_consent?: boolean;
          location_consent_updated_at?: string | null;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      trusted_contacts: {
        Row: {
          id: string;
          student_id: string;
          full_name: string;
          relationship: string;
          phone_number: string;
          email: string | null;
          priority_order: number;
          receives_location_share: boolean;
          receives_sos_alerts: boolean;
          is_verified: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          full_name: string;
          relationship: string;
          phone_number: string;
          email?: string | null;
          priority_order?: number;
          receives_location_share?: boolean;
          receives_sos_alerts?: boolean;
          is_verified?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['trusted_contacts']['Insert']>;
        Relationships: [];
      };
      emergency_alerts: {
        Row: {
          id: string;
          student_id: string;
          institution_id: string;
          alert_type:
            | 'sos_immediate'
            | 'unsafe_environment'
            | 'medical_assistance'
            | 'escort_request'
            | 'check_in_missed';
          severity: 'low' | 'moderate' | 'high' | 'critical';
          status:
            | 'draft'
            | 'triggered'
            | 'acknowledged'
            | 'responding'
            | 'resolved'
            | 'cancelled';
          latitude: number | null;
          longitude: number | null;
          accuracy_meters: number | null;
          note: string | null;
          resolution_note: string | null;
          acknowledged_by: string | null;
          acknowledged_at: string | null;
          resolved_by: string | null;
          resolved_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          institution_id: string;
          alert_type:
            | 'sos_immediate'
            | 'unsafe_environment'
            | 'medical_assistance'
            | 'escort_request'
            | 'check_in_missed';
          severity?: 'low' | 'moderate' | 'high' | 'critical';
          status?:
            | 'draft'
            | 'triggered'
            | 'acknowledged'
            | 'responding'
            | 'resolved'
            | 'cancelled';
          latitude?: number | null;
          longitude?: number | null;
          accuracy_meters?: number | null;
          note?: string | null;
          resolution_note?: string | null;
          acknowledged_by?: string | null;
          acknowledged_at?: string | null;
          resolved_by?: string | null;
          resolved_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['emergency_alerts']['Insert']>;
        Relationships: [];
      };
      location_share_sessions: {
        Row: {
          id: string;
          student_id: string;
          share_token_hash: string;
          expires_at: string;
          is_active: boolean;
          last_latitude: number | null;
          last_longitude: number | null;
          last_recorded_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          share_token_hash: string;
          expires_at: string;
          is_active?: boolean;
          last_latitude?: number | null;
          last_longitude?: number | null;
          last_recorded_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['location_share_sessions']['Insert']>;
        Relationships: [];
      };
      safe_zones: {
        Row: {
          id: string;
          institution_id: string;
          name: string;
          category: 'security_post' | 'health_centre' | 'main_gate' | 'lit_walkway';
          description: string | null;
          latitude: number | null;
          longitude: number | null;
          hours_of_operation: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          institution_id: string;
          name: string;
          category: 'security_post' | 'health_centre' | 'main_gate' | 'lit_walkway';
          description?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          hours_of_operation?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['safe_zones']['Insert']>;
        Relationships: [];
      };
      safety_resources: {
        Row: {
          id: string;
          institution_id: string | null;
          title: string;
          category: 'hotline' | 'guide' | 'health_support' | 'security_desk' | 'policy';
          summary: string;
          contact_value: string | null;
          is_published: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          institution_id?: string | null;
          title: string;
          category: 'hotline' | 'guide' | 'health_support' | 'security_desk' | 'policy';
          summary: string;
          contact_value?: string | null;
          is_published?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['safety_resources']['Insert']>;
        Relationships: [];
      };
      notification_deliveries: {
        Row: {
          id: string;
          alert_id: string | null;
          institution_id: string | null;
          channel: 'sms' | 'push' | 'email';
          recipient_role: string;
          recipient_masked: string;
          delivery_status: 'queued' | 'sent' | 'delivered' | 'failed';
          provider_reference: string | null;
          error_summary: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          alert_id?: string | null;
          institution_id?: string | null;
          channel: 'sms' | 'push' | 'email';
          recipient_role: string;
          recipient_masked: string;
          delivery_status: 'queued' | 'sent' | 'delivered' | 'failed';
          provider_reference?: string | null;
          error_summary?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['notification_deliveries']['Insert']>;
        Relationships: [];
      };
      aria_conversations: {
        Row: {
          id: string;
          student_id: string;
          title: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          title?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['aria_conversations']['Insert']>;
        Relationships: [];
      };
      aria_messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender: 'student' | 'aria';
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender: 'student' | 'aria';
          content: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['aria_messages']['Insert']>;
        Relationships: [];
      };
      role_audit_log: {
        Row: {
          id: string;
          target_user_id: string;
          changed_by: string | null;
          previous_role: string;
          new_role: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          target_user_id: string;
          changed_by?: string | null;
          previous_role: string;
          new_role: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['role_audit_log']['Insert']>;
        Relationships: [];
      };
      admin_audit_log: {
        Row: {
          id: string;
          actor_id: string | null;
          actor_role: string | null;
          institution_id: string | null;
          action: string;
          target_type: string;
          target_id: string | null;
          summary: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          actor_role?: string | null;
          institution_id?: string | null;
          action: string;
          target_type: string;
          target_id?: string | null;
          summary: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['admin_audit_log']['Insert']>;
        Relationships: [];
      };
    };
    Views: {
      active_emergency_locations: {
        Row: {
          id: string;
          institution_id: string;
          alert_type: string;
          severity: string;
          status: string;
          latitude: number;
          longitude: number;
          accuracy_meters: number | null;
          note: string | null;
          created_at: string;
        };
        Relationships: [];
      };
    };
    Functions: {
      current_user_role: {
        Args: Record<string, never>;
        Returns: string;
      };
      current_user_institution_id: {
        Args: Record<string, never>;
        Returns: string | null;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
