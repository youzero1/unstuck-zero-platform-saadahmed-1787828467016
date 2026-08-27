export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academy_attempts: {
        Row: {
          answers: Json
          created_at: string
          id: string
          passed: boolean
          score: number
          total: number
          track_id: string
          user_id: string
        }
        Insert: {
          answers?: Json
          created_at?: string
          id?: string
          passed?: boolean
          score?: number
          total?: number
          track_id: string
          user_id: string
        }
        Update: {
          answers?: Json
          created_at?: string
          id?: string
          passed?: boolean
          score?: number
          total?: number
          track_id?: string
          user_id?: string
        }
        Relationships: []
      }
      academy_practice_reviews: {
        Row: {
          created_at: string
          feedback: Json
          id: string
          passed: boolean
          score: number
          submission: Json
          total: number
          user_id: string
        }
        Insert: {
          created_at?: string
          feedback?: Json
          id?: string
          passed?: boolean
          score?: number
          submission?: Json
          total?: number
          user_id: string
        }
        Update: {
          created_at?: string
          feedback?: Json
          id?: string
          passed?: boolean
          score?: number
          submission?: Json
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      academy_progress: {
        Row: {
          created_at: string
          id: string
          lesson_id: string
          read_at: string
          track_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          lesson_id: string
          read_at?: string
          track_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lesson_id?: string
          read_at?: string
          track_id?: string
          user_id?: string
        }
        Relationships: []
      }
      ambassador_applications: {
        Row: {
          admin_notes: string | null
          availability: string | null
          city: string | null
          community_links: string[]
          community_size: string | null
          country: string | null
          created_at: string
          email: string
          first_event_idea: string | null
          full_name: string
          headshot_url: string | null
          id: string
          interview_at: string | null
          status: string
          track: string
          updated_at: string
          user_id: string | null
          video_url: string | null
          why_summon: string | null
        }
        Insert: {
          admin_notes?: string | null
          availability?: string | null
          city?: string | null
          community_links?: string[]
          community_size?: string | null
          country?: string | null
          created_at?: string
          email: string
          first_event_idea?: string | null
          full_name: string
          headshot_url?: string | null
          id?: string
          interview_at?: string | null
          status?: string
          track?: string
          updated_at?: string
          user_id?: string | null
          video_url?: string | null
          why_summon?: string | null
        }
        Update: {
          admin_notes?: string | null
          availability?: string | null
          city?: string | null
          community_links?: string[]
          community_size?: string | null
          country?: string | null
          created_at?: string
          email?: string
          first_event_idea?: string | null
          full_name?: string
          headshot_url?: string | null
          id?: string
          interview_at?: string | null
          status?: string
          track?: string
          updated_at?: string
          user_id?: string | null
          video_url?: string | null
          why_summon?: string | null
        }
        Relationships: []
      }
      ambassador_credit_grants: {
        Row: {
          ambassador_id: string
          created_at: string
          credits: number
          expires_at: string | null
          granted_by: string | null
          id: string
          note: string | null
          revoked_at: string | null
        }
        Insert: {
          ambassador_id: string
          created_at?: string
          credits: number
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          note?: string | null
          revoked_at?: string | null
        }
        Update: {
          ambassador_id?: string
          created_at?: string
          credits?: number
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          note?: string | null
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ambassador_credit_grants_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassador_credit_balances"
            referencedColumns: ["ambassador_id"]
          },
          {
            foreignKeyName: "ambassador_credit_grants_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
        ]
      }
      ambassador_events: {
        Row: {
          ambassador_id: string
          capacity: number | null
          cover_url: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          external_links: Json
          gallery_urls: string[]
          id: string
          location_type: string
          logo_url: string | null
          online_url: string | null
          playbook_key: string | null
          review_note: string | null
          slug: string
          starts_at: string
          status: string
          timezone: string
          title: string
          updated_at: string
          venue: string | null
          video_url: string | null
        }
        Insert: {
          ambassador_id: string
          capacity?: number | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          external_links?: Json
          gallery_urls?: string[]
          id?: string
          location_type?: string
          logo_url?: string | null
          online_url?: string | null
          playbook_key?: string | null
          review_note?: string | null
          slug: string
          starts_at: string
          status?: string
          timezone?: string
          title: string
          updated_at?: string
          venue?: string | null
          video_url?: string | null
        }
        Update: {
          ambassador_id?: string
          capacity?: number | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          external_links?: Json
          gallery_urls?: string[]
          id?: string
          location_type?: string
          logo_url?: string | null
          online_url?: string | null
          playbook_key?: string | null
          review_note?: string | null
          slug?: string
          starts_at?: string
          status?: string
          timezone?: string
          title?: string
          updated_at?: string
          venue?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ambassador_events_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassador_credit_balances"
            referencedColumns: ["ambassador_id"]
          },
          {
            foreignKeyName: "ambassador_events_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
        ]
      }
      ambassador_members: {
        Row: {
          ambassador_id: string
          consent: boolean
          created_at: string
          email: string
          id: string
          name: string | null
          source: string
          unsubscribed_at: string | null
        }
        Insert: {
          ambassador_id: string
          consent?: boolean
          created_at?: string
          email: string
          id?: string
          name?: string | null
          source?: string
          unsubscribed_at?: string | null
        }
        Update: {
          ambassador_id?: string
          consent?: boolean
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          source?: string
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ambassador_members_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassador_credit_balances"
            referencedColumns: ["ambassador_id"]
          },
          {
            foreignKeyName: "ambassador_members_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
        ]
      }
      ambassador_points_ledger: {
        Row: {
          action: string
          ambassador_id: string
          created_at: string
          id: string
          note: string | null
          points: number
          ref_id: string | null
        }
        Insert: {
          action: string
          ambassador_id: string
          created_at?: string
          id?: string
          note?: string | null
          points: number
          ref_id?: string | null
        }
        Update: {
          action?: string
          ambassador_id?: string
          created_at?: string
          id?: string
          note?: string | null
          points?: number
          ref_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ambassador_points_ledger_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassador_credit_balances"
            referencedColumns: ["ambassador_id"]
          },
          {
            foreignKeyName: "ambassador_points_ledger_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
        ]
      }
      ambassador_resources: {
        Row: {
          active: boolean
          category: string
          created_at: string
          description: string | null
          file_path: string | null
          id: string
          kind: string
          sort: number
          tier_required: string
          title: string
          url: string | null
        }
        Insert: {
          active?: boolean
          category?: string
          created_at?: string
          description?: string | null
          file_path?: string | null
          id?: string
          kind?: string
          sort?: number
          tier_required?: string
          title: string
          url?: string | null
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          description?: string | null
          file_path?: string | null
          id?: string
          kind?: string
          sort?: number
          tier_required?: string
          title?: string
          url?: string | null
        }
        Relationships: []
      }
      ambassadors: {
        Row: {
          application_id: string | null
          approved_at: string
          avatar_url: string | null
          bio: string | null
          city: string | null
          country: string | null
          created_at: string
          display_name: string
          handle: string
          id: string
          links: Json
          points: number
          status: string
          tier: string
          track: string
          updated_at: string
          user_id: string
        }
        Insert: {
          application_id?: string | null
          approved_at?: string
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          display_name: string
          handle: string
          id?: string
          links?: Json
          points?: number
          status?: string
          tier?: string
          track?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          application_id?: string | null
          approved_at?: string
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          display_name?: string
          handle?: string
          id?: string
          links?: Json
          points?: number
          status?: string
          tier?: string
          track?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ambassadors_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "ambassador_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          actor_id: string | null
          actor_role: string
          created_at: string
          event_hash: string
          event_type: string
          id: string
          payload: Json
          prev_hash: string
          seq: number
          session_id: string
          work_pack_id: string | null
        }
        Insert: {
          actor_id?: string | null
          actor_role?: string
          created_at?: string
          event_hash: string
          event_type: string
          id?: string
          payload?: Json
          prev_hash: string
          seq: number
          session_id: string
          work_pack_id?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_role?: string
          created_at?: string
          event_hash?: string
          event_type?: string
          id?: string
          payload?: Json
          prev_hash?: string
          seq?: number
          session_id?: string
          work_pack_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_work_pack_id_fkey"
            columns: ["work_pack_id"]
            isOneToOne: false
            referencedRelation: "work_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_attempts: {
        Row: {
          challenge_id: string
          created_at: string
          developer_id: string
          flagged: boolean
          focus_lost_count: number
          id: string
          keystroke_metadata: Json | null
          passed: boolean
          paste_count: number
          score: number
          submitted_code: string
          time_taken_seconds: number | null
        }
        Insert: {
          challenge_id: string
          created_at?: string
          developer_id: string
          flagged?: boolean
          focus_lost_count?: number
          id?: string
          keystroke_metadata?: Json | null
          passed?: boolean
          paste_count?: number
          score?: number
          submitted_code?: string
          time_taken_seconds?: number | null
        }
        Update: {
          challenge_id?: string
          created_at?: string
          developer_id?: string
          flagged?: boolean
          focus_lost_count?: number
          id?: string
          keystroke_metadata?: Json | null
          passed?: boolean
          paste_count?: number
          score?: number
          submitted_code?: string
          time_taken_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "challenge_attempts_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          created_at: string
          description: string
          difficulty: string
          id: string
          skill: string
          starter_code: string
          test_cases: Json
          time_limit_seconds: number
          title: string
        }
        Insert: {
          created_at?: string
          description: string
          difficulty: string
          id?: string
          skill: string
          starter_code?: string
          test_cases?: Json
          time_limit_seconds?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          difficulty?: string
          id?: string
          skill?: string
          starter_code?: string
          test_cases?: Json
          time_limit_seconds?: number
          title?: string
        }
        Relationships: []
      }
      cohort_members: {
        Row: {
          cohort_id: string
          created_at: string
          id: string
          joined_at: string
          org_id: string
          user_id: string
        }
        Insert: {
          cohort_id: string
          created_at?: string
          id?: string
          joined_at?: string
          org_id: string
          user_id: string
        }
        Update: {
          cohort_id?: string
          created_at?: string
          id?: string
          joined_at?: string
          org_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cohort_members_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "partner_cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cohort_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "partner_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_code_redemptions: {
        Row: {
          code_id: string
          created_at: string
          credits: number
          id: string
          user_id: string
        }
        Insert: {
          code_id: string
          created_at?: string
          credits: number
          id?: string
          user_id: string
        }
        Update: {
          code_id?: string
          created_at?: string
          credits?: number
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_code_redemptions_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "credit_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_codes: {
        Row: {
          ambassador_id: string | null
          code: string
          created_at: string
          created_by: string | null
          credits: number
          event_id: string | null
          expires_at: string | null
          id: string
          label: string | null
          max_uses: number
          note: string | null
          status: string
          uses: number
        }
        Insert: {
          ambassador_id?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          credits: number
          event_id?: string | null
          expires_at?: string | null
          id?: string
          label?: string | null
          max_uses?: number
          note?: string | null
          status?: string
          uses?: number
        }
        Update: {
          ambassador_id?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          credits?: number
          event_id?: string | null
          expires_at?: string | null
          id?: string
          label?: string | null
          max_uses?: number
          note?: string | null
          status?: string
          uses?: number
        }
        Relationships: [
          {
            foreignKeyName: "credit_codes_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassador_credit_balances"
            referencedColumns: ["ambassador_id"]
          },
          {
            foreignKeyName: "credit_codes_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_codes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "ambassador_events"
            referencedColumns: ["id"]
          },
        ]
      }
      dev_badges: {
        Row: {
          challenge_id: string | null
          developer_id: string
          earned_at: string
          id: string
          skill: string
          tier: string
        }
        Insert: {
          challenge_id?: string | null
          developer_id: string
          earned_at?: string
          id?: string
          skill: string
          tier: string
        }
        Update: {
          challenge_id?: string | null
          developer_id?: string
          earned_at?: string
          id?: string
          skill?: string
          tier?: string
        }
        Relationships: [
          {
            foreignKeyName: "dev_badges_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      dev_earnings: {
        Row: {
          base_share: number
          bonus_breakdown: Json
          created_at: string
          credits: number
          dev_id: string
          id: string
          job_session_id: string | null
          multiplier: number
          status: string
        }
        Insert: {
          base_share?: number
          bonus_breakdown?: Json
          created_at?: string
          credits?: number
          dev_id: string
          id?: string
          job_session_id?: string | null
          multiplier?: number
          status?: string
        }
        Update: {
          base_share?: number
          bonus_breakdown?: Json
          created_at?: string
          credits?: number
          dev_id?: string
          id?: string
          job_session_id?: string | null
          multiplier?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "dev_earnings_dev_id_fkey"
            columns: ["dev_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dev_earnings_dev_id_fkey"
            columns: ["dev_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dev_earnings_job_session_id_fkey"
            columns: ["job_session_id"]
            isOneToOne: false
            referencedRelation: "job_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      event_playbooks: {
        Row: {
          active: boolean
          created_at: string
          difficulty: string
          duration_minutes: number
          format: string
          id: string
          key: string
          materials: string[]
          run_of_show: Json
          sort: number
          summary: string
          title: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          difficulty?: string
          duration_minutes?: number
          format: string
          id?: string
          key: string
          materials?: string[]
          run_of_show?: Json
          sort?: number
          summary: string
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          difficulty?: string
          duration_minutes?: number
          format?: string
          id?: string
          key?: string
          materials?: string[]
          run_of_show?: Json
          sort?: number
          summary?: string
          title?: string
        }
        Relationships: []
      }
      event_recaps: {
        Row: {
          ambassador_id: string
          attendance_count: number
          created_at: string
          event_id: string
          highlights: string | null
          id: string
          photo_paths: string[]
          projects_built: string[]
          reviewed_at: string | null
          reviewed_by: string | null
          social_links: string[]
          status: string
          updated_at: string
        }
        Insert: {
          ambassador_id: string
          attendance_count?: number
          created_at?: string
          event_id: string
          highlights?: string | null
          id?: string
          photo_paths?: string[]
          projects_built?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_links?: string[]
          status?: string
          updated_at?: string
        }
        Update: {
          ambassador_id?: string
          attendance_count?: number
          created_at?: string
          event_id?: string
          highlights?: string | null
          id?: string
          photo_paths?: string[]
          projects_built?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_links?: string[]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_recaps_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassador_credit_balances"
            referencedColumns: ["ambassador_id"]
          },
          {
            foreignKeyName: "event_recaps_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_recaps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "ambassador_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_rsvps: {
        Row: {
          created_at: string
          email: string
          event_id: string
          id: string
          name: string
          note: string | null
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          event_id: string
          id?: string
          name: string
          note?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          name?: string
          note?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "ambassador_events"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_devs: {
        Row: {
          created_at: string
          developer_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          developer_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          developer_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorite_devs_developer_id_fkey"
            columns: ["developer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorite_devs_developer_id_fkey"
            columns: ["developer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorite_devs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorite_devs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_cities: {
        Row: {
          country_name: string
          id: number
          name: string
          state_name: string
        }
        Insert: {
          country_name: string
          id?: number
          name: string
          state_name?: string
        }
        Update: {
          country_name?: string
          id?: number
          name?: string
          state_name?: string
        }
        Relationships: []
      }
      geo_countries: {
        Row: {
          id: number
          iso2: string | null
          name: string
        }
        Insert: {
          id?: number
          iso2?: string | null
          name: string
        }
        Update: {
          id?: number
          iso2?: string | null
          name?: string
        }
        Relationships: []
      }
      geo_states: {
        Row: {
          country_name: string
          id: number
          name: string
        }
        Insert: {
          country_name: string
          id?: number
          name: string
        }
        Update: {
          country_name?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      help_requests: {
        Row: {
          brief: Json | null
          broadcast_started_at: string | null
          broadcast_wave_seconds: number
          broadcast_waves: Json
          completed_at: string | null
          created_at: string
          credits_offered: number
          credits_paid: number | null
          description: string | null
          developer_id: string | null
          id: string
          match_expires_at: string | null
          matched_developer_id: string | null
          preferred_developer_id: string | null
          project_id: string | null
          prompt: string | null
          rating: number | null
          request_type: string
          requester_id: string
          started_at: string | null
          status: string
          tech_stack: string[] | null
        }
        Insert: {
          brief?: Json | null
          broadcast_started_at?: string | null
          broadcast_wave_seconds?: number
          broadcast_waves?: Json
          completed_at?: string | null
          created_at?: string
          credits_offered?: number
          credits_paid?: number | null
          description?: string | null
          developer_id?: string | null
          id?: string
          match_expires_at?: string | null
          matched_developer_id?: string | null
          preferred_developer_id?: string | null
          project_id?: string | null
          prompt?: string | null
          rating?: number | null
          request_type?: string
          requester_id: string
          started_at?: string | null
          status?: string
          tech_stack?: string[] | null
        }
        Update: {
          brief?: Json | null
          broadcast_started_at?: string | null
          broadcast_wave_seconds?: number
          broadcast_waves?: Json
          completed_at?: string | null
          created_at?: string
          credits_offered?: number
          credits_paid?: number | null
          description?: string | null
          developer_id?: string | null
          id?: string
          match_expires_at?: string | null
          matched_developer_id?: string | null
          preferred_developer_id?: string | null
          project_id?: string | null
          prompt?: string | null
          rating?: number | null
          request_type?: string
          requester_id?: string
          started_at?: string | null
          status?: string
          tech_stack?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "help_requests_developer_id_fkey"
            columns: ["developer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_developer_id_fkey"
            columns: ["developer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_matched_developer_id_fkey"
            columns: ["matched_developer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_matched_developer_id_fkey"
            columns: ["matched_developer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_preferred_developer_id_fkey"
            columns: ["preferred_developer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_preferred_developer_id_fkey"
            columns: ["preferred_developer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "public_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "help_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invite_codes: {
        Row: {
          active: boolean
          audience: string
          code: string
          created_at: string
          current_uses: number
          expires_at: string | null
          id: string
          kind: string
          max_uses: number | null
          note: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          audience?: string
          code: string
          created_at?: string
          current_uses?: number
          expires_at?: string | null
          id?: string
          kind?: string
          max_uses?: number | null
          note?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          audience?: string
          code?: string
          created_at?: string
          current_uses?: number
          expires_at?: string | null
          id?: string
          kind?: string
          max_uses?: number | null
          note?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          created_at: string
          email: string
          full_name: string
          github_url: string | null
          id: string
          linkedin_url: string | null
          location: string | null
          notes: string | null
          phone: string | null
          portfolio_url: string | null
          resume_path: string | null
          role_id: string
          role_title: string
          status: string
          updated_at: string
          video_answers: Json
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          github_url?: string | null
          id?: string
          linkedin_url?: string | null
          location?: string | null
          notes?: string | null
          phone?: string | null
          portfolio_url?: string | null
          resume_path?: string | null
          role_id: string
          role_title: string
          status?: string
          updated_at?: string
          video_answers?: Json
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          github_url?: string | null
          id?: string
          linkedin_url?: string | null
          location?: string | null
          notes?: string | null
          phone?: string | null
          portfolio_url?: string | null
          resume_path?: string | null
          role_id?: string
          role_title?: string
          status?: string
          updated_at?: string
          video_answers?: Json
        }
        Relationships: []
      }
      job_sessions: {
        Row: {
          auto_approve_at: string | null
          client_id: string
          completion_summary: string | null
          created_at: string
          credits_charged: number
          dev_earnings_credits: number
          dev_id: string
          help_request_id: string
          id: string
          job_type: string
          marked_complete_at: string | null
          platform_fee_credits: number
          resolved_at: string | null
          revision_count: number
          status: string
          tier: string
          updated_at: string
        }
        Insert: {
          auto_approve_at?: string | null
          client_id: string
          completion_summary?: string | null
          created_at?: string
          credits_charged?: number
          dev_earnings_credits?: number
          dev_id: string
          help_request_id: string
          id?: string
          job_type?: string
          marked_complete_at?: string | null
          platform_fee_credits?: number
          resolved_at?: string | null
          revision_count?: number
          status?: string
          tier?: string
          updated_at?: string
        }
        Update: {
          auto_approve_at?: string | null
          client_id?: string
          completion_summary?: string | null
          created_at?: string
          credits_charged?: number
          dev_earnings_credits?: number
          dev_id?: string
          help_request_id?: string
          id?: string
          job_type?: string
          marked_complete_at?: string | null
          platform_fee_credits?: number
          resolved_at?: string | null
          revision_count?: number
          status?: string
          tier?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_sessions_dev_id_fkey"
            columns: ["dev_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_sessions_dev_id_fkey"
            columns: ["dev_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_sessions_help_request_id_fkey"
            columns: ["help_request_id"]
            isOneToOne: false
            referencedRelation: "help_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      master_agreement_acceptances: {
        Row: {
          accepted_at: string
          acknowledgements: Json
          audience: string
          created_at: string
          id: string
          master_agreement_id: string
          signer_name: string | null
          terms_hash: string
          user_agent: string | null
          user_id: string
          version: string
        }
        Insert: {
          accepted_at?: string
          acknowledgements?: Json
          audience: string
          created_at?: string
          id?: string
          master_agreement_id: string
          signer_name?: string | null
          terms_hash: string
          user_agent?: string | null
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          acknowledgements?: Json
          audience?: string
          created_at?: string
          id?: string
          master_agreement_id?: string
          signer_name?: string | null
          terms_hash?: string
          user_agent?: string | null
          user_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "master_agreement_acceptances_master_agreement_id_fkey"
            columns: ["master_agreement_id"]
            isOneToOne: false
            referencedRelation: "master_agreements"
            referencedColumns: ["id"]
          },
        ]
      }
      master_agreements: {
        Row: {
          active: boolean
          audience: string
          body: string
          body_hash: string
          clause_versions: string[]
          created_at: string
          effective_at: string
          id: string
          title: string
          updated_at: string
          version: string
        }
        Insert: {
          active?: boolean
          audience: string
          body: string
          body_hash: string
          clause_versions?: string[]
          created_at?: string
          effective_at?: string
          id?: string
          title: string
          updated_at?: string
          version: string
        }
        Update: {
          active?: boolean
          audience?: string
          body?: string
          body_hash?: string
          clause_versions?: string[]
          created_at?: string
          effective_at?: string
          id?: string
          title?: string
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          created_at: string
          help_request_id: string
          id: string
          sender_id: string
          type: string
        }
        Insert: {
          content: string
          created_at?: string
          help_request_id: string
          id?: string
          sender_id: string
          type?: string
        }
        Update: {
          content?: string
          created_at?: string
          help_request_id?: string
          id?: string
          sender_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_help_request_id_fkey"
            columns: ["help_request_id"]
            isOneToOne: false
            referencedRelation: "help_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          metadata: Json
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_cohorts: {
        Row: {
          active: boolean
          code: string
          created_at: string
          ends_at: string | null
          id: string
          member_credit_grant: number
          name: string
          org_id: string
          seat_limit: number | null
          seats_used: number
          starts_at: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          ends_at?: string | null
          id?: string
          member_credit_grant?: number
          name: string
          org_id: string
          seat_limit?: number | null
          seats_used?: number
          starts_at?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          member_credit_grant?: number
          name?: string
          org_id?: string
          seat_limit?: number | null
          seats_used?: number
          starts_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_cohorts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "partner_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_invites: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          code: string
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          member_role: string
          note: string | null
          org_id: string
          status: string
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          member_role?: string
          note?: string | null
          org_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          member_role?: string
          note?: string | null
          org_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_invites_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "partner_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_members: {
        Row: {
          created_at: string
          credit_cap: number | null
          credits_used: number
          id: string
          member_role: string
          org_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          credit_cap?: number | null
          credits_used?: number
          id?: string
          member_role?: string
          org_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credit_cap?: number | null
          credits_used?: number
          id?: string
          member_role?: string
          org_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "partner_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_orgs: {
        Row: {
          contact_email: string | null
          created_at: string
          created_by: string | null
          credit_pool: number
          credits_spent: number
          funding_model: string
          id: string
          name: string
          org_type: string
          per_member_cap: number | null
          slug: string
          status: string
          updated_at: string
          website: string | null
        }
        Insert: {
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          credit_pool?: number
          credits_spent?: number
          funding_model?: string
          id?: string
          name: string
          org_type?: string
          per_member_cap?: number | null
          slug: string
          status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          credit_pool?: number
          credits_spent?: number
          funding_model?: string
          id?: string
          name?: string
          org_type?: string
          per_member_cap?: number | null
          slug?: string
          status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          academy_tracks_completed: string[]
          access_approved_at: string | null
          access_note: string | null
          access_requested_at: string | null
          access_status: string
          application_status: string
          audience_segment: string | null
          availability: string
          avatar_url: string | null
          avg_rating: number
          bio: string | null
          created_at: string
          credits: number
          dev_application_status: string | null
          dev_github_username: string | null
          dev_specialties: string[] | null
          email: string | null
          full_name: string | null
          github_url: string | null
          hourly_rate: number
          id: string
          is_founding_dev: boolean
          is_online: boolean
          launch_cohort: string | null
          linkedin_url: string | null
          onboarding_done: boolean
          plan: string
          portfolio_url: string | null
          rating: number
          role: string
          skills: string[] | null
          specialties: string[] | null
          terms_accepted_at: string | null
          tier: string
          tier_locked: boolean
          timezone: string | null
          total_completed_jobs: number
          total_earnings: number
          total_sessions: number
          updated_at: string
          years_experience: string | null
        }
        Insert: {
          academy_tracks_completed?: string[]
          access_approved_at?: string | null
          access_note?: string | null
          access_requested_at?: string | null
          access_status?: string
          application_status?: string
          audience_segment?: string | null
          availability?: string
          avatar_url?: string | null
          avg_rating?: number
          bio?: string | null
          created_at?: string
          credits?: number
          dev_application_status?: string | null
          dev_github_username?: string | null
          dev_specialties?: string[] | null
          email?: string | null
          full_name?: string | null
          github_url?: string | null
          hourly_rate?: number
          id: string
          is_founding_dev?: boolean
          is_online?: boolean
          launch_cohort?: string | null
          linkedin_url?: string | null
          onboarding_done?: boolean
          plan?: string
          portfolio_url?: string | null
          rating?: number
          role?: string
          skills?: string[] | null
          specialties?: string[] | null
          terms_accepted_at?: string | null
          tier?: string
          tier_locked?: boolean
          timezone?: string | null
          total_completed_jobs?: number
          total_earnings?: number
          total_sessions?: number
          updated_at?: string
          years_experience?: string | null
        }
        Update: {
          academy_tracks_completed?: string[]
          access_approved_at?: string | null
          access_note?: string | null
          access_requested_at?: string | null
          access_status?: string
          application_status?: string
          audience_segment?: string | null
          availability?: string
          avatar_url?: string | null
          avg_rating?: number
          bio?: string | null
          created_at?: string
          credits?: number
          dev_application_status?: string | null
          dev_github_username?: string | null
          dev_specialties?: string[] | null
          email?: string | null
          full_name?: string | null
          github_url?: string | null
          hourly_rate?: number
          id?: string
          is_founding_dev?: boolean
          is_online?: boolean
          launch_cohort?: string | null
          linkedin_url?: string | null
          onboarding_done?: boolean
          plan?: string
          portfolio_url?: string | null
          rating?: number
          role?: string
          skills?: string[] | null
          specialties?: string[] | null
          terms_accepted_at?: string | null
          tier?: string
          tier_locked?: boolean
          timezone?: string | null
          total_completed_jobs?: number
          total_earnings?: number
          total_sessions?: number
          updated_at?: string
          years_experience?: string | null
        }
        Relationships: []
      }
      project_files: {
        Row: {
          content: string
          created_at: string
          id: string
          path: string
          project_id: string
          updated_at: string
        }
        Insert: {
          content?: string
          created_at?: string
          id?: string
          path: string
          project_id: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          path?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "public_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          allow_remix: boolean
          brief: Json | null
          chat_history: Json
          created_at: string
          deployed_url: string | null
          description: string | null
          design_config: Json
          entry_point: string | null
          framework: string
          id: string
          is_multi_file: boolean
          is_public: boolean
          latest_code: string | null
          name: string
          owner_id: string
          preview_url: string | null
          published_at: string | null
          remix_count: number
          remix_of: string | null
          repo_url: string | null
          slug: string | null
          status: string
          tech_stack: string[] | null
          updated_at: string
          visibility: string
        }
        Insert: {
          allow_remix?: boolean
          brief?: Json | null
          chat_history?: Json
          created_at?: string
          deployed_url?: string | null
          description?: string | null
          design_config?: Json
          entry_point?: string | null
          framework?: string
          id?: string
          is_multi_file?: boolean
          is_public?: boolean
          latest_code?: string | null
          name?: string
          owner_id: string
          preview_url?: string | null
          published_at?: string | null
          remix_count?: number
          remix_of?: string | null
          repo_url?: string | null
          slug?: string | null
          status?: string
          tech_stack?: string[] | null
          updated_at?: string
          visibility?: string
        }
        Update: {
          allow_remix?: boolean
          brief?: Json | null
          chat_history?: Json
          created_at?: string
          deployed_url?: string | null
          description?: string | null
          design_config?: Json
          entry_point?: string | null
          framework?: string
          id?: string
          is_multi_file?: boolean
          is_public?: boolean
          latest_code?: string | null
          name?: string
          owner_id?: string
          preview_url?: string | null
          published_at?: string | null
          remix_count?: number
          remix_of?: string | null
          repo_url?: string | null
          slug?: string | null
          status?: string
          tech_stack?: string[] | null
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_remix_of_fkey"
            columns: ["remix_of"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_remix_of_fkey"
            columns: ["remix_of"]
            isOneToOne: false
            referencedRelation: "public_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      security_certificates: {
        Row: {
          app_name: string
          controls_examined: number
          controls_total: number
          counts: Json
          coverage_pct: number
          created_at: string
          domains: Json
          id: string
          issued_at: string
          out_of_scope: string | null
          public_id: string
          review_id: string
          reviewer_name: string
          reviewer_tier: string | null
          revoked_at: string | null
          root_hash: string
          session_id: string
          standard_version: string
          supersedes_public_id: string | null
          valid_until: string | null
        }
        Insert: {
          app_name: string
          controls_examined?: number
          controls_total?: number
          counts?: Json
          coverage_pct?: number
          created_at?: string
          domains?: Json
          id?: string
          issued_at?: string
          out_of_scope?: string | null
          public_id: string
          review_id: string
          reviewer_name?: string
          reviewer_tier?: string | null
          revoked_at?: string | null
          root_hash: string
          session_id: string
          standard_version: string
          supersedes_public_id?: string | null
          valid_until?: string | null
        }
        Update: {
          app_name?: string
          controls_examined?: number
          controls_total?: number
          counts?: Json
          coverage_pct?: number
          created_at?: string
          domains?: Json
          id?: string
          issued_at?: string
          out_of_scope?: string | null
          public_id?: string
          review_id?: string
          reviewer_name?: string
          reviewer_tier?: string | null
          revoked_at?: string | null
          root_hash?: string
          session_id?: string
          standard_version?: string
          supersedes_public_id?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_certificates_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "security_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      security_findings: {
        Row: {
          control_id: string | null
          created_at: string
          id: string
          impact: string
          raised_by: string | null
          recommendation: string
          reproduction: string
          resolved_at: string | null
          review_id: string
          severity: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          control_id?: string | null
          created_at?: string
          id?: string
          impact?: string
          raised_by?: string | null
          recommendation?: string
          reproduction?: string
          resolved_at?: string | null
          review_id: string
          severity: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          control_id?: string | null
          created_at?: string
          id?: string
          impact?: string
          raised_by?: string | null
          recommendation?: string
          reproduction?: string
          resolved_at?: string | null
          review_id?: string
          severity?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "security_findings_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "security_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      security_review_controls: {
        Row: {
          control_id: string
          created_at: string
          domain_id: string
          evidence: Json
          id: string
          note: string | null
          recorded_by: string | null
          result: string
          review_id: string
          updated_at: string
        }
        Insert: {
          control_id: string
          created_at?: string
          domain_id: string
          evidence?: Json
          id?: string
          note?: string | null
          recorded_by?: string | null
          result: string
          review_id: string
          updated_at?: string
        }
        Update: {
          control_id?: string
          created_at?: string
          domain_id?: string
          evidence?: Json
          id?: string
          note?: string | null
          recorded_by?: string | null
          result?: string
          review_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "security_review_controls_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "security_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      security_reviews: {
        Row: {
          app_name: string
          client_id: string
          completed_at: string | null
          created_at: string
          help_request_id: string | null
          id: string
          project_id: string | null
          reviewer_id: string | null
          scope: Json
          session_id: string
          standard_version: string
          started_at: string | null
          status: string
          supersedes_review_id: string | null
          updated_at: string
          valid_until: string | null
          validity_days: number
          work_pack_id: string | null
        }
        Insert: {
          app_name?: string
          client_id: string
          completed_at?: string | null
          created_at?: string
          help_request_id?: string | null
          id?: string
          project_id?: string | null
          reviewer_id?: string | null
          scope?: Json
          session_id: string
          standard_version?: string
          started_at?: string | null
          status?: string
          supersedes_review_id?: string | null
          updated_at?: string
          valid_until?: string | null
          validity_days?: number
          work_pack_id?: string | null
        }
        Update: {
          app_name?: string
          client_id?: string
          completed_at?: string | null
          created_at?: string
          help_request_id?: string | null
          id?: string
          project_id?: string | null
          reviewer_id?: string | null
          scope?: Json
          session_id?: string
          standard_version?: string
          started_at?: string | null
          status?: string
          supersedes_review_id?: string | null
          updated_at?: string
          valid_until?: string | null
          validity_days?: number
          work_pack_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_reviews_help_request_id_fkey"
            columns: ["help_request_id"]
            isOneToOne: false
            referencedRelation: "help_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "security_reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "security_reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "public_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "security_reviews_supersedes_review_id_fkey"
            columns: ["supersedes_review_id"]
            isOneToOne: false
            referencedRelation: "security_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "security_reviews_work_pack_id_fkey"
            columns: ["work_pack_id"]
            isOneToOne: false
            referencedRelation: "work_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      templates: {
        Row: {
          category: string
          created_at: string
          description: string
          featured: boolean
          files: Json
          icon: string | null
          id: string
          is_published: boolean
          name: string
          remix_count: number
          tags: string[] | null
          thumbnail_colors: string[] | null
          thumbnail_url: string | null
          updated_at: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string
          featured?: boolean
          files?: Json
          icon?: string | null
          id?: string
          is_published?: boolean
          name: string
          remix_count?: number
          tags?: string[] | null
          thumbnail_colors?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          featured?: boolean
          files?: Json
          icon?: string | null
          id?: string
          is_published?: boolean
          name?: string
          remix_count?: number
          tags?: string[] | null
          thumbnail_colors?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          help_request_id: string | null
          id: string
          type: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          help_request_id?: string | null
          id?: string
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          help_request_id?: string | null
          id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_help_request_id_fkey"
            columns: ["help_request_id"]
            isOneToOne: false
            referencedRelation: "help_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_receipts: {
        Row: {
          created_at: string
          event_count: number
          first_event_at: string | null
          id: string
          issued_at: string
          last_event_at: string | null
          public_id: string
          root_hash: string
          session_id: string
          terms_hash: string
          work_pack_id: string | null
        }
        Insert: {
          created_at?: string
          event_count?: number
          first_event_at?: string | null
          id?: string
          issued_at?: string
          last_event_at?: string | null
          public_id: string
          root_hash: string
          session_id: string
          terms_hash?: string
          work_pack_id?: string | null
        }
        Update: {
          created_at?: string
          event_count?: number
          first_event_at?: string | null
          id?: string
          issued_at?: string
          last_event_at?: string | null
          public_id?: string
          root_hash?: string
          session_id?: string
          terms_hash?: string
          work_pack_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_receipts_work_pack_id_fkey"
            columns: ["work_pack_id"]
            isOneToOne: false
            referencedRelation: "work_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          audience_segment: string
          city: string | null
          company: string | null
          country: string | null
          created_at: string
          email: string
          email_consent: boolean
          email_consent_at: string | null
          full_name: string | null
          id: string
          location: string | null
          position: number
          referral_code: string
          referral_count: number
          referred_by: string | null
          role: string
          source: string | null
          state_region: string | null
          use_case: string | null
        }
        Insert: {
          audience_segment?: string
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          email: string
          email_consent?: boolean
          email_consent_at?: string | null
          full_name?: string | null
          id?: string
          location?: string | null
          position?: number
          referral_code?: string
          referral_count?: number
          referred_by?: string | null
          role?: string
          source?: string | null
          state_region?: string | null
          use_case?: string | null
        }
        Update: {
          audience_segment?: string
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          email?: string
          email_consent?: boolean
          email_consent_at?: string | null
          full_name?: string | null
          id?: string
          location?: string | null
          position?: number
          referral_code?: string
          referral_count?: number
          referred_by?: string | null
          role?: string
          source?: string | null
          state_region?: string | null
          use_case?: string | null
        }
        Relationships: []
      }
      work_pack_acceptances: {
        Row: {
          accepted_at: string
          acknowledgements: Json
          clause_versions: string[]
          created_at: string
          id: string
          party_id: string
          party_role: string
          signer_name: string | null
          terms_hash: string
          user_agent: string | null
          work_pack_id: string
        }
        Insert: {
          accepted_at?: string
          acknowledgements?: Json
          clause_versions?: string[]
          created_at?: string
          id?: string
          party_id: string
          party_role: string
          signer_name?: string | null
          terms_hash: string
          user_agent?: string | null
          work_pack_id: string
        }
        Update: {
          accepted_at?: string
          acknowledgements?: Json
          clause_versions?: string[]
          created_at?: string
          id?: string
          party_id?: string
          party_role?: string
          signer_name?: string | null
          terms_hash?: string
          user_agent?: string | null
          work_pack_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_pack_acceptances_work_pack_id_fkey"
            columns: ["work_pack_id"]
            isOneToOne: false
            referencedRelation: "work_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      work_packs: {
        Row: {
          acceptance_criteria: string
          budget_cents: number
          clause_versions: string[]
          client_id: string
          created_at: string
          developer_id: string | null
          id: string
          ip_assignment_text: string | null
          master_agreement_id: string | null
          master_version: string | null
          nda_text: string | null
          scope: string
          session_id: string
          status: string
          terms_hash: string
          title: string
          updated_at: string
        }
        Insert: {
          acceptance_criteria?: string
          budget_cents?: number
          clause_versions?: string[]
          client_id: string
          created_at?: string
          developer_id?: string | null
          id?: string
          ip_assignment_text?: string | null
          master_agreement_id?: string | null
          master_version?: string | null
          nda_text?: string | null
          scope?: string
          session_id: string
          status?: string
          terms_hash?: string
          title?: string
          updated_at?: string
        }
        Update: {
          acceptance_criteria?: string
          budget_cents?: number
          clause_versions?: string[]
          client_id?: string
          created_at?: string
          developer_id?: string | null
          id?: string
          ip_assignment_text?: string | null
          master_agreement_id?: string | null
          master_version?: string | null
          nda_text?: string | null
          scope?: string
          session_id?: string
          status?: string
          terms_hash?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_packs_master_agreement_id_fkey"
            columns: ["master_agreement_id"]
            isOneToOne: false
            referencedRelation: "master_agreements"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      ambassador_credit_balances: {
        Row: {
          ambassador_id: string | null
          credits_granted: number | null
          credits_used: number | null
          display_name: string | null
          handle: string | null
        }
        Insert: {
          ambassador_id?: string | null
          credits_granted?: never
          credits_used?: never
          display_name?: string | null
          handle?: string | null
        }
        Update: {
          ambassador_id?: string | null
          credits_granted?: never
          credits_used?: never
          display_name?: string | null
          handle?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          availability: string | null
          avatar_url: string | null
          avg_rating: number | null
          bio: string | null
          created_at: string | null
          dev_github_username: string | null
          dev_specialties: string[] | null
          full_name: string | null
          github_url: string | null
          hourly_rate: number | null
          id: string | null
          is_founding_dev: boolean | null
          is_online: boolean | null
          portfolio_url: string | null
          rating: number | null
          role: string | null
          skills: string[] | null
          specialties: string[] | null
          tier: string | null
          timezone: string | null
          total_completed_jobs: number | null
          total_sessions: number | null
          years_experience: string | null
        }
        Insert: {
          availability?: string | null
          avatar_url?: string | null
          avg_rating?: number | null
          bio?: string | null
          created_at?: string | null
          dev_github_username?: string | null
          dev_specialties?: string[] | null
          full_name?: string | null
          github_url?: string | null
          hourly_rate?: number | null
          id?: string | null
          is_founding_dev?: boolean | null
          is_online?: boolean | null
          portfolio_url?: string | null
          rating?: number | null
          role?: string | null
          skills?: string[] | null
          specialties?: string[] | null
          tier?: string | null
          timezone?: string | null
          total_completed_jobs?: number | null
          total_sessions?: number | null
          years_experience?: string | null
        }
        Update: {
          availability?: string | null
          avatar_url?: string | null
          avg_rating?: number | null
          bio?: string | null
          created_at?: string | null
          dev_github_username?: string | null
          dev_specialties?: string[] | null
          full_name?: string | null
          github_url?: string | null
          hourly_rate?: number | null
          id?: string | null
          is_founding_dev?: boolean | null
          is_online?: boolean | null
          portfolio_url?: string | null
          rating?: number | null
          role?: string | null
          skills?: string[] | null
          specialties?: string[] | null
          tier?: string | null
          timezone?: string | null
          total_completed_jobs?: number | null
          total_sessions?: number | null
          years_experience?: string | null
        }
        Relationships: []
      }
      public_projects: {
        Row: {
          allow_remix: boolean | null
          description: string | null
          framework: string | null
          id: string | null
          name: string | null
          owner_avatar: string | null
          owner_id: string | null
          owner_name: string | null
          published_at: string | null
          remix_count: number | null
          remix_of: string | null
          slug: string | null
          tech_stack: string[] | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_remix_of_fkey"
            columns: ["remix_of"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_remix_of_fkey"
            columns: ["remix_of"]
            isOneToOne: false
            referencedRelation: "public_projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_create_credit_code: {
        Args: {
          _ambassador_id?: string
          _code?: string
          _credits: number
          _event_id?: string
          _expires_at?: string
          _label?: string
          _max_uses: number
          _note?: string
        }
        Returns: {
          ambassador_id: string | null
          code: string
          created_at: string
          created_by: string | null
          credits: number
          event_id: string | null
          expires_at: string | null
          id: string
          label: string | null
          max_uses: number
          note: string | null
          status: string
          uses: number
        }
        SetofOptions: {
          from: "*"
          to: "credit_codes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_expire_ambassador_grant: {
        Args: { _grant_id: string }
        Returns: undefined
      }
      admin_expire_credit_code: {
        Args: { _code_id: string }
        Returns: undefined
      }
      admin_grant_ambassador_credits: {
        Args: {
          _ambassador_id: string
          _credits: number
          _expires_at?: string
          _note?: string
        }
        Returns: string
      }
      ambassador_credits_remaining: {
        Args: { _ambassador_id: string }
        Returns: number
      }
      award_ambassador_points: {
        Args: {
          _action: string
          _ambassador_id: string
          _note?: string
          _points: number
          _ref_id?: string
        }
        Returns: number
      }
      claim_help_request: {
        Args: { p_developer_id: string; p_request_id: string }
        Returns: boolean
      }
      create_notification: {
        Args: {
          p_body?: string
          p_metadata?: Json
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      current_ambassador_id: { Args: never; Returns: string }
      current_profile_role: { Args: never; Returns: string }
      event_rsvp_insights: {
        Args: { p_event_id: string }
        Returns: {
          account_age_days: number
          account_created_at: string
          codes_redeemed: Json
          credits_balance: number
          credits_used: number
          email: string
          events_attended: number
          events_registered: number
          has_account: boolean
          name: string
          note: string
          projects: Json
          rsvp_at: string
          rsvp_id: string
        }[]
      }
      expire_match: { Args: { p_request_id: string }; Returns: undefined }
      get_public_certificate: {
        Args: { p_public_id: string }
        Returns: {
          app_name: string
          controls_examined: number
          controls_total: number
          counts: Json
          coverage_pct: number
          created_at: string
          domains: Json
          id: string
          issued_at: string
          out_of_scope: string | null
          public_id: string
          review_id: string
          reviewer_name: string
          reviewer_tier: string | null
          revoked_at: string | null
          root_hash: string
          session_id: string
          standard_version: string
          supersedes_public_id: string | null
          valid_until: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "security_certificates"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      increment_completed_jobs: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      is_partner_admin: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_partner_member: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      redeem_credit_code: { Args: { p_code: string }; Returns: number }
      redeem_partner_invite: { Args: { p_code: string }; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
