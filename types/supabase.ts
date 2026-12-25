// types/supabase.ts
// TypeScript types untuk schema Supabase (dihasilkan manual sesuai migration 0001)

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
      profiles: {
        Row: {
          id: string;
          parent_name: string;
          email: string | null;
          phone: string | null;
          role: string | null;
          status: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          parent_name?: string;
          email?: string | null;
          phone?: string | null;
          role?: string | null;
          status?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          parent_name?: string;
          email?: string | null;
          phone?: string | null;
          role?: string | null;
          status?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      children: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          age: number;
          special_needs: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          name: string;
          age: number;
          special_needs?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          name?: string;
          age?: number;
          special_needs?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          title: string;
          category: string;
          age_range: string;
          price: number;
          seats: number;
          image: string | null;
          description: string | null;
          facilitator: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          age_range: string;
          price?: number;
          seats?: number;
          image?: string | null;
          description?: string | null;
          facilitator?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          category?: string;
          age_range?: string;
          price?: number;
          seats?: number;
          image?: string | null;
          description?: string | null;
          facilitator?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      vouchers: {
        Row: {
          id: string;
          code: string;
          discount_amount: number;
          description: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          discount_amount?: number;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          discount_amount?: number;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          profile_id: string | null;
          course_id: string | null;
          child_name: string | null;
          whatsapp: string | null;
          voucher_code: string | null;
          discount: number;
          total_amount: number;
          status: string;
          payment_method: string | null;
          payment_proof_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id?: string | null;
          course_id?: string | null;
          child_name?: string | null;
          whatsapp?: string | null;
          voucher_code?: string | null;
          discount?: number;
          total_amount?: number;
          status?: string;
          payment_method?: string | null;
          payment_proof_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string | null;
          course_id?: string | null;
          child_name?: string | null;
          whatsapp?: string | null;
          voucher_code?: string | null;
          discount?: number;
          total_amount?: number;
          status?: string;
          payment_method?: string | null;
          payment_proof_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      screening_results: {
        Row: {
          id: string;
          child_id: string | null;
          child_name: string | null;
          category: string;
          status: string;
          score_date: string;
          psychologist_notes: string | null;
          filled_by: string | null;
          review_status: string | null;
          score_pct: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          child_id?: string | null;
          child_name?: string | null;
          category: string;
          status?: string;
          score_date?: string;
          psychologist_notes?: string | null;
          filled_by?: string | null;
          review_status?: string | null;
          score_pct?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          child_id?: string | null;
          child_name?: string | null;
          category?: string;
          status?: string;
          score_date?: string;
          psychologist_notes?: string | null;
          filled_by?: string | null;
          review_status?: string | null;
          score_pct?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      consultations: {
        Row: {
          id: string;
          profile_id: string | null;
          parent_name: string;
          child_name: string;
          specialist_name: string;
          specialist_role: string;
          topic: string;
          preferred_date: string;
          whatsapp: string | null;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id?: string | null;
          parent_name?: string;
          child_name?: string;
          specialist_name: string;
          specialist_role?: string;
          topic?: string;
          preferred_date?: string;
          whatsapp?: string | null;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string | null;
          parent_name?: string;
          child_name?: string;
          specialist_name?: string;
          specialist_role?: string;
          topic?: string;
          preferred_date?: string;
          whatsapp?: string | null;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      worksheets: {
        Row: {
          id: string;
          title: string;
          age_group: string;
          category: string;
          pages: number;
          file_url: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          age_group: string;
          category: string;
          pages?: number;
          file_url?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          age_group?: string;
          category?: string;
          pages?: number;
          file_url?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      teacher_profiles: {
        Row: {
          profile_id: string;
          specialization: string;
          education: string | null;
          experience_years: number;
          status_approval: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          profile_id: string;
          specialization: string;
          education?: string | null;
          experience_years?: number;
          status_approval?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          profile_id?: string;
          specialization?: string;
          education?: string | null;
          experience_years?: number;
          status_approval?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      volunteer_profiles: {
        Row: {
          profile_id: string;
          city: string | null;
          occupation: string | null;
          availability: string | null;
          motivation: string | null;
          status_approval: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          profile_id: string;
          city?: string | null;
          occupation?: string | null;
          availability?: string | null;
          motivation?: string | null;
          status_approval?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          profile_id?: string;
          city?: string | null;
          occupation?: string | null;
          availability?: string | null;
          motivation?: string | null;
          status_approval?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      partner_profiles: {
        Row: {
          profile_id: string;
          brand_name: string;
          business_type: string;
          website_social: string | null;
          status_approval: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          profile_id: string;
          brand_name: string;
          business_type: string;
          website_social?: string | null;
          status_approval?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          profile_id?: string;
          brand_name?: string;
          business_type?: string;
          website_social?: string | null;
          status_approval?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      collaboration_profiles: {
        Row: {
          profile_id: string;
          institution_name: string;
          project_type: string;
          proposal_note: string | null;
          status_approval: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          profile_id: string;
          institution_name: string;
          project_type: string;
          proposal_note?: string | null;
          status_approval?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          profile_id?: string;
          institution_name?: string;
          project_type?: string;
          proposal_note?: string | null;
          status_approval?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      teaching_schedules: {
        Row: {
          id: string;
          teacher_id: string | null;
          teacher_name: string;
          course_id: string | null;
          course_title: string;
          session_date: string;
          time_slot: string;
          room: string;
          student_count: number;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id?: string | null;
          teacher_name?: string;
          course_id?: string | null;
          course_title: string;
          session_date: string;
          time_slot?: string;
          room?: string;
          student_count?: number;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string | null;
          teacher_name?: string;
          course_id?: string | null;
          course_title?: string;
          session_date?: string;
          time_slot?: string;
          room?: string;
          student_count?: number;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      student_attendance: {
        Row: {
          id: string;
          teacher_id: string | null;
          teacher_name: string;
          course_title: string;
          session_date: string;
          student_name: string;
          status: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id?: string | null;
          teacher_name?: string;
          course_title: string;
          session_date: string;
          student_name: string;
          status?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string | null;
          teacher_name?: string;
          course_title?: string;
          session_date?: string;
          student_name?: string;
          status?: string;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      volunteer_schedules: {
        Row: {
          id: string;
          volunteer_id: string | null;
          volunteer_name: string;
          task_title: string;
          course_title: string;
          session_date: string;
          time_slot: string;
          location: string;
          duration_hours: number;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          volunteer_id?: string | null;
          volunteer_name?: string;
          task_title: string;
          course_title?: string;
          session_date: string;
          time_slot?: string;
          location?: string;
          duration_hours?: number;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          volunteer_id?: string | null;
          volunteer_name?: string;
          task_title?: string;
          course_title?: string;
          session_date?: string;
          time_slot?: string;
          location?: string;
          duration_hours?: number;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      volunteer_attendance: {
        Row: {
          id: string;
          volunteer_id: string | null;
          volunteer_name: string;
          schedule_id: string | null;
          task_title: string;
          check_in_date: string;
          time_slot: string;
          hours: number;
          points_earned: number;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          volunteer_id?: string | null;
          volunteer_name?: string;
          schedule_id?: string | null;
          task_title: string;
          check_in_date: string;
          time_slot?: string;
          hours?: number;
          points_earned?: number;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          volunteer_id?: string | null;
          volunteer_name?: string;
          schedule_id?: string | null;
          task_title?: string;
          check_in_date?: string;
          time_slot?: string;
          hours?: number;
          points_earned?: number;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      volunteer_docs: {
        Row: {
          id: string;
          volunteer_id: string | null;
          volunteer_name: string;
          title: string;
          course_title: string;
          activity_date: string;
          caption: string | null;
          media_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          volunteer_id?: string | null;
          volunteer_name?: string;
          title: string;
          course_title?: string;
          activity_date: string;
          caption?: string | null;
          media_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          volunteer_id?: string | null;
          volunteer_name?: string;
          title?: string;
          course_title?: string;
          activity_date?: string;
          caption?: string | null;
          media_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      partner_leads: {
        Row: {
          id: string;
          partner_id: string | null;
          partner_name: string;
          lead_name: string;
          contact: string;
          program: string;
          status: string;
          estimated_value: number;
          commission_rate: number;
          commission_status: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          partner_id?: string | null;
          partner_name?: string;
          lead_name: string;
          contact?: string;
          program?: string;
          status?: string;
          estimated_value?: number;
          commission_rate?: number;
          commission_status?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          partner_id?: string | null;
          partner_name?: string;
          lead_name?: string;
          contact?: string;
          program?: string;
          status?: string;
          estimated_value?: number;
          commission_rate?: number;
          commission_status?: string;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      collab_projects: {
        Row: {
          id: string;
          owner_id: string | null;
          owner_name: string;
          title: string;
          partner_institution: string;
          progress: number;
          status: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          title: string;
          partner_institution?: string;
          progress?: number;
          status?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          title?: string;
          partner_institution?: string;
          progress?: number;
          status?: string;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      collab_agendas: {
        Row: {
          id: string;
          owner_id: string | null;
          owner_name: string;
          title: string;
          agenda_date: string;
          time_slot: string;
          location: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          title: string;
          agenda_date: string;
          time_slot?: string;
          location?: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          title?: string;
          agenda_date?: string;
          time_slot?: string;
          location?: string;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      collab_mous: {
        Row: {
          id: string;
          owner_id: string | null;
          owner_name: string;
          title: string;
          party_name: string;
          signed_date: string;
          status: string;
          file_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          title: string;
          party_name?: string;
          signed_date: string;
          status?: string;
          file_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          title?: string;
          party_name?: string;
          signed_date?: string;
          status?: string;
          file_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      collab_team_members: {
        Row: {
          id: string;
          owner_id: string | null;
          name: string;
          role_title: string;
          division: string;
          contact: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          name: string;
          role_title?: string;
          division?: string;
          contact?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string | null;
          name?: string;
          role_title?: string;
          division?: string;
          contact?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      shared_documents: {
        Row: {
          id: string;
          owner_id: string | null;
          owner_name: string;
          scope: string;
          title: string;
          category: string;
          file_type: string;
          file_size: string;
          file_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          scope?: string;
          title: string;
          category?: string;
          file_type?: string;
          file_size?: string;
          file_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string | null;
          owner_name?: string;
          scope?: string;
          title?: string;
          category?: string;
          file_type?: string;
          file_size?: string;
          file_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
