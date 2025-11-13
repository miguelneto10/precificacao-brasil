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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      cost_items: {
        Row: {
          category: string
          code: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          tags: string[] | null
          unit_cost: number
          unit_of_measure: string
          updated_at: string
        }
        Insert: {
          category: string
          code?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          tags?: string[] | null
          unit_cost: number
          unit_of_measure: string
          updated_at?: string
        }
        Update: {
          category?: string
          code?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          tags?: string[] | null
          unit_cost?: number
          unit_of_measure?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          proposal_id: string | null
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          proposal_id?: string | null
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          proposal_id?: string | null
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar: string | null
          created_at: string | null
          email: string
          id: string
          is_active: boolean
          name: string
          updated_at: string | null
        }
        Insert: {
          avatar?: string | null
          created_at?: string | null
          email: string
          id: string
          is_active?: boolean
          name: string
          updated_at?: string | null
        }
        Update: {
          avatar?: string | null
          created_at?: string | null
          email?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      proposal_item_elements: {
        Row: {
          approved: boolean | null
          created_at: string
          id: string
          name: string
          proposal_item_id: string
          quantity: number
          rejection_reason: string | null
          total_cost: number
          type: Database["public"]["Enums"]["element_type"]
          unit_cost: number
          unit_of_measure: string
        }
        Insert: {
          approved?: boolean | null
          created_at?: string
          id?: string
          name: string
          proposal_item_id: string
          quantity: number
          rejection_reason?: string | null
          total_cost: number
          type: Database["public"]["Enums"]["element_type"]
          unit_cost: number
          unit_of_measure: string
        }
        Update: {
          approved?: boolean | null
          created_at?: string
          id?: string
          name?: string
          proposal_item_id?: string
          quantity?: number
          rejection_reason?: string | null
          total_cost?: number
          type?: Database["public"]["Enums"]["element_type"]
          unit_cost?: number
          unit_of_measure?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_item_elements_proposal_item_id_fkey"
            columns: ["proposal_item_id"]
            isOneToOne: false
            referencedRelation: "proposal_items"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_items: {
        Row: {
          approved: boolean | null
          category: string
          code: string | null
          cost_item_id: string
          cost_item_name: string
          created_at: string
          description: string | null
          direct_cost: number | null
          equipment_cost: number | null
          hours: number | null
          id: string
          km: number | null
          labor_cost: number | null
          markup: number | null
          material_cost: number | null
          proposal_id: string
          quantity: number
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          total_cost: number
          unit_cost: number
          unit_of_measure: string
          updated_at: string
        }
        Insert: {
          approved?: boolean | null
          category: string
          code?: string | null
          cost_item_id: string
          cost_item_name: string
          created_at?: string
          description?: string | null
          direct_cost?: number | null
          equipment_cost?: number | null
          hours?: number | null
          id?: string
          km?: number | null
          labor_cost?: number | null
          markup?: number | null
          material_cost?: number | null
          proposal_id: string
          quantity: number
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          total_cost: number
          unit_cost: number
          unit_of_measure: string
          updated_at?: string
        }
        Update: {
          approved?: boolean | null
          category?: string
          code?: string | null
          cost_item_id?: string
          cost_item_name?: string
          created_at?: string
          description?: string | null
          direct_cost?: number | null
          equipment_cost?: number | null
          hours?: number | null
          id?: string
          km?: number | null
          labor_cost?: number | null
          markup?: number | null
          material_cost?: number | null
          proposal_id?: string
          quantity?: number
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          total_cost?: number
          unit_cost?: number
          unit_of_measure?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_items_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          client_company_name: string
          client_name: string | null
          contractual_adjustment_base_month: string
          contractual_adjustment_indicator: string
          contractual_adjustment_percentage: number | null
          created_at: string
          created_by: string
          dimensioning_responsible: string
          evaluation_responsible: string | null
          expected_delivery_date: string
          id: string
          payment_terms: string | null
          payment_terms_days: number
          proposal_number: string
          proposal_validity_days: number
          proposal_validity_end: string
          proposal_validity_start: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          service_location_address: string
          service_location_lat: number | null
          service_location_lng: number | null
          status: Database["public"]["Enums"]["proposal_status"]
          summary: string
          total_value: number
          updated_at: string
          version: number
        }
        Insert: {
          client_company_name: string
          client_name?: string | null
          contractual_adjustment_base_month: string
          contractual_adjustment_indicator: string
          contractual_adjustment_percentage?: number | null
          created_at?: string
          created_by: string
          dimensioning_responsible: string
          evaluation_responsible?: string | null
          expected_delivery_date: string
          id?: string
          payment_terms?: string | null
          payment_terms_days?: number
          proposal_number: string
          proposal_validity_days?: number
          proposal_validity_end: string
          proposal_validity_start: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          service_location_address: string
          service_location_lat?: number | null
          service_location_lng?: number | null
          status?: Database["public"]["Enums"]["proposal_status"]
          summary: string
          total_value?: number
          updated_at?: string
          version?: number
        }
        Update: {
          client_company_name?: string
          client_name?: string | null
          contractual_adjustment_base_month?: string
          contractual_adjustment_indicator?: string
          contractual_adjustment_percentage?: number | null
          created_at?: string
          created_by?: string
          dimensioning_responsible?: string
          evaluation_responsible?: string | null
          expected_delivery_date?: string
          id?: string
          payment_terms?: string | null
          payment_terms_days?: number
          proposal_number?: string
          proposal_validity_days?: number
          proposal_validity_end?: string
          proposal_validity_start?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          service_location_address?: string
          service_location_lat?: number | null
          service_location_lng?: number | null
          status?: Database["public"]["Enums"]["proposal_status"]
          summary?: string
          total_value?: number
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_next_proposal_number: { Args: never; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "vendedor" | "analista" | "gerente" | "admin"
      element_type: "material" | "labor" | "equipment" | "other"
      proposal_status:
        | "draft"
        | "pending_review"
        | "in_review"
        | "approved"
        | "rejected"
        | "sent"
        | "won"
        | "lost"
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
    Enums: {
      app_role: ["vendedor", "analista", "gerente", "admin"],
      element_type: ["material", "labor", "equipment", "other"],
      proposal_status: [
        "draft",
        "pending_review",
        "in_review",
        "approved",
        "rejected",
        "sent",
        "won",
        "lost",
      ],
    },
  },
} as const
