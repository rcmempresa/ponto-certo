CREATE OR REPLACE FUNCTION public.enforce_employee_punch_rules()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE v_today date := (now() AT TIME ZONE 'Atlantic/Madeira')::date; v_day date;
BEGIN
  IF auth.uid() IS NULL OR public.is_admin(auth.uid()) THEN RETURN COALESCE(NEW, OLD); END IF;
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'Apenas o administrador pode alterar picagens' USING ERRCODE = '42501';
  END IF;
  NEW.user_id := auth.uid();
  IF NOT COALESCE(NEW.manual, false) THEN
    NEW.timestamp := now();
    NEW.status := 'aprovado';
    RETURN NEW;
  END IF;
  v_day := (NEW.timestamp AT TIME ZONE 'Atlantic/Madeira')::date;
  IF v_day > v_today OR NEW.timestamp > now() + interval '1 minute' AND v_day > v_today THEN
    RAISE EXCEPTION 'Não é possível registar picagens em dias futuros' USING ERRCODE = '22023';
  END IF;
  NEW.status := CASE WHEN v_day = v_today THEN 'aprovado' ELSE 'pendente' END;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS enforce_employee_punch_rules ON public.ponto;
CREATE TRIGGER enforce_employee_punch_rules BEFORE INSERT OR UPDATE OR DELETE ON public.ponto
FOR EACH ROW EXECUTE FUNCTION public.enforce_employee_punch_rules();