CREATE OR REPLACE FUNCTION public.enforce_employee_punch_rules()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE v_today date := (now() AT TIME ZONE 'Atlantic/Madeira')::date; v_day date;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_day := (NEW.timestamp AT TIME ZONE 'Atlantic/Madeira')::date;
    IF EXISTS (SELECT 1 FROM public.ferias f WHERE f.user_id = NEW.user_id AND f.status = 'aprovado' AND v_day BETWEEN f.data_inicio AND f.data_fim) THEN
      RAISE EXCEPTION 'Não é possível registar ponto em dias com férias aprovadas' USING ERRCODE = '22023';
    END IF;
    IF EXISTS (SELECT 1 FROM public.baixas_medicas b WHERE b.user_id = NEW.user_id AND b.status = 'aprovado' AND v_day BETWEEN b.data_inicio AND b.data_fim) THEN
      RAISE EXCEPTION 'Não é possível registar ponto em dias com baixa médica aprovada' USING ERRCODE = '22023';
    END IF;
  END IF;
  IF auth.uid() IS NULL OR public.is_admin(auth.uid()) THEN RETURN COALESCE(NEW, OLD); END IF;
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'Apenas o administrador pode alterar picagens' USING ERRCODE = '42501';
  END IF;
  NEW.user_id := auth.uid();
  IF NOT COALESCE(NEW.manual, false) THEN
    NEW.timestamp := now();
    NEW.status := 'aprovado';
    v_day := v_today;
    IF EXISTS (SELECT 1 FROM public.ferias f WHERE f.user_id = NEW.user_id AND f.status = 'aprovado' AND v_day BETWEEN f.data_inicio AND f.data_fim)
       OR EXISTS (SELECT 1 FROM public.baixas_medicas b WHERE b.user_id = NEW.user_id AND b.status = 'aprovado' AND v_day BETWEEN b.data_inicio AND b.data_fim) THEN
      RAISE EXCEPTION 'Não é possível registar ponto em dias com férias ou baixa aprovadas' USING ERRCODE = '22023';
    END IF;
    RETURN NEW;
  END IF;
  v_day := (NEW.timestamp AT TIME ZONE 'Atlantic/Madeira')::date;
  IF v_day > v_today THEN
    RAISE EXCEPTION 'Não é possível registar picagens em dias futuros' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.ferias f WHERE f.user_id = NEW.user_id AND f.status = 'aprovado' AND v_day BETWEEN f.data_inicio AND f.data_fim)
     OR EXISTS (SELECT 1 FROM public.baixas_medicas b WHERE b.user_id = NEW.user_id AND b.status = 'aprovado' AND v_day BETWEEN b.data_inicio AND b.data_fim) THEN
    RAISE EXCEPTION 'Não é possível registar ponto em dias com férias ou baixa aprovadas' USING ERRCODE = '22023';
  END IF;
  NEW.status := CASE WHEN v_day = v_today THEN 'aprovado' ELSE 'pendente' END;
  RETURN NEW;
END $$;