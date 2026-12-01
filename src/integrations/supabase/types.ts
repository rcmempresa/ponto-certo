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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_activity_logs: {
        Row: {
          acao: string
          actor_email: string | null
          actor_id: string | null
          actor_nome: string
          actor_tipo: string
          created_at: string
          descricao: string
          detalhes: NonNullable<Json>
          entidade: string
          id: string
          registo_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          actor_email?: string | null
          actor_id?: string | null
          actor_nome?: string
          actor_tipo?: string
          created_at?: string
          descricao: string
          detalhes?: NonNullable<Json>
          entidade: string
          id?: string
          registo_id?: string | null
        }
        Update: {
          acao?: string
          actor_email?: string | null
          actor_id?: string | null
          actor_nome?: string
          actor_tipo?: string
          created_at?: string
          descricao?: string
          detalhes?: NonNullable<Json>
          entidade?: string
          id?: string
          registo_id?: string | null
        }
        Relationships: []
      }
      baixas_medicas: {
        Row: {
          comprovativo_url: string | null
          created_at: string
          data_fim: string
          data_inicio: string
          id: string
          observacoes: string | null
          status: Database["public"]["Enums"]["request_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comprovativo_url?: string | null
          created_at?: string
          data_fim: string
          data_inicio: string
          id?: string
          observacoes?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          comprovativo_url?: string | null
          created_at?: string
          data_fim?: string
          data_inicio?: string
          id?: string
          observacoes?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      documento_categorias: {
        Row: {
          created_at: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
        }
        Relationships: []
      }
      documento_permissoes: {
        Row: {
          created_at: string
          documento_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          documento_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          documento_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documento_permissoes_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
        ]
      }
      documento_subcategorias: {
        Row: {
          categoria: string
          created_at: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string
          id?: string
          nome: string
        }
        Update: {
          categoria?: string
          created_at?: string
          id?: string
          nome?: string
        }
        Relationships: []
      }
      documentos: {
        Row: {
          aviso_dias: number
          aviso_enviado_em: string | null
          categoria: string
          created_at: string
          ficheiro_url: string
          id: string
          subcategoria_id: string | null
          titulo: string
          uploaded_by: string | null
          validade: string | null
          visibilidade_geral: boolean
        }
        ComputedFields: never
        Insert: {
          aviso_dias?: number
          aviso_enviado_em?: string | null
          categoria?: string
          created_at?: string
          ficheiro_url: string
          id?: string
          subcategoria_id?: string | null
          titulo: string
          uploaded_by?: string | null
          validade?: string | null
          visibilidade_geral?: boolean
        }
        Update: {
          aviso_dias?: number
          aviso_enviado_em?: string | null
          categoria?: string
          created_at?: string
          ficheiro_url?: string
          id?: string
          subcategoria_id?: string | null
          titulo?: string
          uploaded_by?: string | null
          validade?: string | null
          visibilidade_geral?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "documentos_subcategoria_id_fkey"
            columns: ["subcategoria_id"]
            isOneToOne: false
            referencedRelation: "documento_subcategorias"
            referencedColumns: ["id"]
          },
        ]
      }
      faltas: {
        Row: {
          comprovativo_url: string | null
          created_at: string
          data: string
          hora_fim: string | null
          hora_inicio: string | null
          id: string
          motivo: string
          status: Database["public"]["Enums"]["request_status"]
          tipo_falta: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comprovativo_url?: string | null
          created_at?: string
          data: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          motivo: string
          status?: Database["public"]["Enums"]["request_status"]
          tipo_falta?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          comprovativo_url?: string | null
          created_at?: string
          data?: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          motivo?: string
          status?: Database["public"]["Enums"]["request_status"]
          tipo_falta?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ferias: {
        Row: {
          created_at: string
          data_fim: string
          data_inicio: string
          id: string
          status: Database["public"]["Enums"]["request_status"]
          tipo_fim: string
          tipo_inicio: string
          tipo_periodo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_fim: string
          data_inicio: string
          id?: string
          status?: Database["public"]["Enums"]["request_status"]
          tipo_fim?: string
          tipo_inicio?: string
          tipo_periodo?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data_fim?: string
          data_inicio?: string
          id?: string
          status?: Database["public"]["Enums"]["request_status"]
          tipo_fim?: string
          tipo_inicio?: string
          tipo_periodo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      folgas_trabalhadas: {
        Row: {
          created_at: string
          data: string
          horas: number
          id: string
          motivo: string | null
          status: string
          tipo_dia: string
          tipo_periodo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          horas?: number
          id?: string
          motivo?: string | null
          status?: string
          tipo_dia?: string
          tipo_periodo?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: string
          horas?: number
          id?: string
          motivo?: string | null
          status?: string
          tipo_dia?: string
          tipo_periodo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      horas_extra: {
        Row: {
          created_at: string
          data: string
          hora_fim: string | null
          hora_inicio: string | null
          id: string
          minutos_extra: number
          motivo: string | null
          status: string
          tipo_periodo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          minutos_extra?: number
          motivo?: string | null
          status?: string
          tipo_periodo?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: string
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          minutos_extra?: number
          motivo?: string | null
          status?: string
          tipo_periodo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          lida: boolean
          mensagem: string
          referencia_id: string | null
          referencia_tipo: string | null
          tipo: string
          titulo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lida?: boolean
          mensagem: string
          referencia_id?: string | null
          referencia_tipo?: string | null
          tipo: string
          titulo: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lida?: boolean
          mensagem?: string
          referencia_id?: string | null
          referencia_tipo?: string | null
          tipo?: string
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      ponto: {
        Row: {
          id: string
          localizacao: string | null
          manual: boolean
          observacoes: string | null
          status: string
          timestamp: string
          tipo: Database["public"]["Enums"]["ponto_tipo"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          localizacao?: string | null
          manual?: boolean
          observacoes?: string | null
          status?: string
          timestamp?: string
          tipo: Database["public"]["Enums"]["ponto_tipo"]
          user_id: string
        }
        Update: {
          id?: string
          localizacao?: string | null
          manual?: boolean
          observacoes?: string | null
          status?: string
          timestamp?: string
          tipo?: Database["public"]["Enums"]["ponto_tipo"]
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          cargo: string | null
          created_at: string
          email: string
          id: string
          nome: string
          saldo_ferias: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cargo?: string | null
          created_at?: string
          email: string
          id: string
          nome?: string
          saldo_ferias?: number
          updated_at?: string
        }
        Update: {
          cargo?: string | null
          created_at?: string
          email?: string
          id?: string
          nome?: string
          saldo_ferias?: number
          updated_at?: string
        }
        Relationships: []
      }
      tarefas: {
        Row: {
          concluida_em: string | null
          concluida_por: string | null
          conclusao_email_estado: string
          created_at: string
          created_by: string
          data_inicio: string
          descricao: string
          id: string
          lembretes_dias: number[]
          lembretes_processados: number[]
          responsavel_id: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          concluida_em?: string | null
          concluida_por?: string | null
          conclusao_email_estado?: string
          created_at?: string
          created_by: string
          data_inicio: string
          descricao?: string
          id?: string
          lembretes_dias?: number[]
          lembretes_processados?: number[]
          responsavel_id?: string | null
          titulo: string
        }
        Update: {
          concluida_em?: string | null
          concluida_por?: string | null
          conclusao_email_estado?: string
          created_at?: string
          created_by?: string
          data_inicio?: string
          descricao?: string
          id?: string
          lembretes_dias?: number[]
          lembretes_processados?: number[]
          responsavel_id?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "tarefas_concluida_por_fkey"
            columns: ["concluida_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_area_permissions: {
        Row: {
          area: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          area?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_area_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      agent_decide_request: {
        Args: {
          p_id: string
          p_motivo?: string
          p_status: string
          p_tipo: string
        }
        Returns: Json
      }
      agent_register_punch: {
        Args: {
          p_localizacao?: string
          p_tipo: Database["public"]["Enums"]["ponto_tipo"]
          p_user_id: string
        }
        Returns: Json
      }
      has_area: { Args: { _area: string; _user_id: string }; Returns: boolean }
      is_admin: { Args: { _user_id?: string }; Returns: boolean }
      is_manager: { Args: { _user_id: string }; Returns: boolean }
      registar_atividade_admin: {
        Args: {
          p_acao: string
          p_actor_id?: string
          p_descricao: string
          p_detalhes?: Json
          p_entidade: string
          p_registo_id?: string
        }
        Returns: string
      }
      rename_document_category: {
        Args: { new_name: string; old_name: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
      ponto_tipo: "entrada" | "saida"
      request_status: "pendente" | "aprovado" | "rejeitado"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
      ponto_tipo: ["entrada", "saida"],
      request_status: ["pendente", "aprovado", "rejeitado"],
    },
  },
} as const
