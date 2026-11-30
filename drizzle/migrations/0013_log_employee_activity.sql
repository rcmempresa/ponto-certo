ALTER TABLE public.admin_activity_logs ADD COLUMN IF NOT EXISTS actor_tipo text NOT NULL DEFAULT 'gerente';
UPDATE public.admin_activity_logs SET actor_tipo = 'gerente' WHERE actor_tipo IS DISTINCT FROM 'gerente';
CREATE INDEX IF NOT EXISTS admin_activity_logs_actor_idx ON public.admin_activity_logs (actor_tipo, actor_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.registar_atividade_admin(p_acao text, p_entidade text, p_descricao text, p_registo_id text DEFAULT NULL::text, p_detalhes jsonb DEFAULT '{}'::jsonb, p_actor_id uuid DEFAULT NULL::uuid)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := COALESCE(auth.uid(), p_actor_id);
  v_is_admin boolean;
  v_nome text; v_email text; v_id uuid;
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Autor em falta' USING ERRCODE = '42501'; END IF;
  v_is_admin := public.is_admin(v_actor);
  -- Utilizadores autenticados só registam se forem admin; contexto de serviço (sem sessão) pode registar funcionários.
  IF auth.uid() IS NOT NULL AND NOT v_is_admin THEN
    RAISE EXCEPTION 'Apenas administradores podem registar atividade' USING ERRCODE = '42501';
  END IF;
  IF p_acao NOT IN ('criou', 'concluiu', 'eliminou', 'exportou', 'visualizou') THEN
    RAISE EXCEPTION 'Ação de atividade inválida' USING ERRCODE = '22023';
  END IF;
  IF p_entidade IS NULL OR length(btrim(p_entidade)) NOT BETWEEN 1 AND 80
     OR p_descricao IS NULL OR length(btrim(p_descricao)) NOT BETWEEN 1 AND 500 THEN
    RAISE EXCEPTION 'Dados de atividade inválidos' USING ERRCODE = '22023';
  END IF;
  SELECT nome, email INTO v_nome, v_email FROM public.profiles WHERE id = v_actor;
  IF NOT FOUND THEN RAISE EXCEPTION 'Autor não encontrado' USING ERRCODE = 'P0002'; END IF;
  INSERT INTO public.admin_activity_logs (actor_id, actor_nome, actor_email, actor_tipo, acao, entidade, registo_id, descricao, detalhes)
  VALUES (v_actor, COALESCE(NULLIF(v_nome, ''), v_email, 'Utilizador'), v_email,
    CASE WHEN v_is_admin THEN 'gerente' ELSE 'funcionario' END,
    p_acao, btrim(p_entidade), left(p_registo_id, 100), btrim(p_descricao),
    CASE WHEN pg_column_size(COALESCE(p_detalhes, '{}'::jsonb)) <= 16384 THEN COALESCE(p_detalhes, '{}'::jsonb) ELSE '{}'::jsonb END
  ) RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.track_admin_activity()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_is_admin boolean := false;
  v_via_agente boolean := false;
  v_actor_nome text; v_actor_email text;
  v_data jsonb; v_old jsonb; v_record_id text;
  v_target_user uuid; v_target_name text;
  v_action text; v_entity_label text; v_description text;
  v_details jsonb := '{}'::jsonb; v_changed jsonb;
  v_old_status text; v_new_status text;
BEGIN
  BEGIN
  v_data := CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;

  IF v_actor IS NULL THEN
    -- Contexto de serviço (agente externo): só registar criações feitas em nome de um funcionário.
    IF TG_OP <> 'INSERT' OR NOT (v_data ? 'user_id') OR (v_data->>'user_id') !~* '^[0-9a-f-]{36}$' THEN
      RETURN COALESCE(NEW, OLD);
    END IF;
    v_actor := (v_data->>'user_id')::uuid;
    v_via_agente := true;
  END IF;

  v_is_admin := public.is_admin(v_actor);
  IF v_via_agente AND v_is_admin THEN RETURN COALESCE(NEW, OLD); END IF;

  SELECT nome, email INTO v_actor_nome, v_actor_email FROM public.profiles WHERE id = v_actor;
  v_old := CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE NULL END;
  v_record_id := COALESCE(v_data->>'id', v_data->>'nome');

  v_entity_label := CASE TG_TABLE_NAME
    WHEN 'ponto' THEN 'ponto' WHEN 'ferias' THEN 'férias' WHEN 'faltas' THEN 'falta'
    WHEN 'baixas_medicas' THEN 'baixa médica' WHEN 'horas_extra' THEN 'horas extra'
    WHEN 'folgas_trabalhadas' THEN 'folga trabalhada' WHEN 'profiles' THEN 'colaborador'
    WHEN 'user_roles' THEN 'permissão' WHEN 'documentos' THEN 'documento'
    WHEN 'documento_categorias' THEN 'categoria' WHEN 'documento_subcategorias' THEN 'subcategoria'
    WHEN 'documento_permissoes' THEN 'acesso a documento' ELSE TG_TABLE_NAME END;

  IF v_data ? 'user_id' AND (v_data->>'user_id') ~* '^[0-9a-f-]{36}$' THEN
    v_target_user := (v_data->>'user_id')::uuid;
  ELSIF TG_TABLE_NAME = 'profiles' THEN
    v_target_user := (v_data->>'id')::uuid;
  END IF;
  IF v_target_user IS NOT NULL THEN
    SELECT COALESCE(NULLIF(nome, ''), email) INTO v_target_name FROM public.profiles WHERE id = v_target_user;
  END IF;
  v_target_name := COALESCE(v_target_name, NULLIF(v_data->>'titulo', ''), NULLIF(v_data->>'nome', ''));

  IF TG_OP = 'INSERT' THEN v_action := 'criou';
  ELSIF TG_OP = 'DELETE' THEN v_action := 'eliminou';
  ELSE
    v_old_status := v_old->>'status'; v_new_status := v_data->>'status';
    IF v_old_status IS DISTINCT FROM v_new_status AND v_new_status IN ('aprovado', 'rejeitado') THEN
      v_action := CASE v_new_status WHEN 'aprovado' THEN 'aprovou' ELSE 'rejeitou' END;
    ELSE v_action := 'editou'; END IF;
  END IF;

  IF v_is_admin THEN
    v_description := v_action || ' ' || v_entity_label || COALESCE(' de ' || v_target_name, '') || '.';
  ELSIF TG_TABLE_NAME = 'ponto' AND TG_OP = 'INSERT' THEN
    v_description := 'registou ' || COALESCE(v_data->>'tipo', 'ponto')
      || CASE WHEN (v_data->>'manual')::boolean THEN ' manual' ELSE '' END
      || CASE WHEN v_via_agente THEN ' (via agente)' ELSE '' END || '.';
  ELSIF TG_OP = 'INSERT' THEN
    v_description := 'submeteu pedido de ' || v_entity_label || CASE WHEN v_via_agente THEN ' (via agente)' ELSE '' END || '.';
  ELSIF TG_OP = 'DELETE' THEN
    v_description := 'cancelou pedido de ' || v_entity_label || '.';
  ELSIF TG_TABLE_NAME = 'profiles' THEN
    v_description := 'editou o próprio perfil.';
  ELSE
    v_description := 'editou pedido de ' || v_entity_label || '.';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    SELECT jsonb_agg(key ORDER BY key) INTO v_changed FROM jsonb_object_keys(v_data) AS key
    WHERE v_data->key IS DISTINCT FROM v_old->key
      AND key NOT IN ('updated_at', 'aviso_enviado_em', 'lembretes_processados', 'conclusao_email_estado');
    IF NOT v_is_admin AND v_changed IS NULL THEN RETURN COALESCE(NEW, OLD); END IF;
    v_details := jsonb_build_object('campos_alterados', COALESCE(v_changed, '[]'::jsonb));
  END IF;
  v_details := v_details || jsonb_strip_nulls(jsonb_build_object(
    'estado', v_data->>'status', 'data', v_data->>'data', 'data_inicio', v_data->>'data_inicio',
    'data_fim', v_data->>'data_fim', 'categoria', v_data->>'categoria', 'tipo', v_data->>'tipo'));

  INSERT INTO public.admin_activity_logs (actor_id, actor_nome, actor_email, actor_tipo, acao, entidade, registo_id, descricao, detalhes)
  VALUES (v_actor, COALESCE(NULLIF(v_actor_nome, ''), v_actor_email, 'Utilizador'), v_actor_email,
    CASE WHEN v_is_admin THEN 'gerente' ELSE 'funcionario' END,
    v_action, TG_TABLE_NAME, v_record_id, left(v_description, 500), v_details);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Falha ao registar atividade: %', SQLERRM;
  END;
  RETURN COALESCE(NEW, OLD);
END;
$function$;