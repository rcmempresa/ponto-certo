-- Permitir picar o ponto em dias com meio dia de férias aprovadas.
-- Apenas dias inteiros de férias ficam bloqueados; meios dias deixam picar normalmente.
-- Baixas médicas continuam a bloquear todos os dias, sem exceções.

CREATE OR REPLACE FUNCTION public.enforce_employee_punch_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _date       DATE;
  _ferias     RECORD;
  _is_half    BOOLEAN;
BEGIN
  _date := (NEW.timestamp AT TIME ZONE 'Atlantic/Madeira')::date;

  -- Baixas médicas bloqueiam sempre, independentemente do tipo de período
  IF EXISTS (
    SELECT 1 FROM public.baixas_medicas
    WHERE user_id   = NEW.user_id
      AND status    = 'aprovado'
      AND data_inicio <= _date
      AND data_fim    >= _date
  ) THEN
    RAISE EXCEPTION 'Não é possível registar ponto em dias com baixa médica aprovada.'
      USING ERRCODE = '22023';
  END IF;

  -- Procurar período de férias aprovado que cobre este dia
  SELECT * INTO _ferias
  FROM public.ferias
  WHERE user_id   = NEW.user_id
    AND status    = 'aprovado'
    AND data_inicio <= _date
    AND data_fim    >= _date
  LIMIT 1;

  IF FOUND THEN
    -- Determinar se este dia concreto é apenas meio dia de férias
    IF _date = _ferias.data_inicio AND _date = _ferias.data_fim THEN
      -- Período de um único dia: meio dia quando tipo_inicio='tarde' OU tipo_fim='manha'
      _is_half := (_ferias.tipo_inicio = 'tarde' OR _ferias.tipo_fim = 'manha');
    ELSIF _date = _ferias.data_inicio THEN
      -- Primeiro dia de um período multi-dia: meio dia quando começa à tarde
      _is_half := (_ferias.tipo_inicio = 'tarde');
    ELSIF _date = _ferias.data_fim THEN
      -- Último dia de um período multi-dia: meio dia quando termina de manhã
      _is_half := (_ferias.tipo_fim = 'manha');
    ELSE
      -- Dias intermédios são sempre dias inteiros de férias
      _is_half := FALSE;
    END IF;

    IF NOT _is_half THEN
      RAISE EXCEPTION 'Não é possível registar ponto em dias com férias aprovadas.'
        USING ERRCODE = '22023';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Recriar trigger (substitui a versão anterior)
DROP TRIGGER IF EXISTS trg_enforce_punch_rules ON public.ponto;
CREATE TRIGGER trg_enforce_punch_rules
  BEFORE INSERT ON public.ponto
  FOR EACH ROW EXECUTE FUNCTION public.enforce_employee_punch_rules();
