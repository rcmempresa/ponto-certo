DO $$
DECLARE v_def text;
BEGIN
  SELECT pg_get_functiondef('public.track_admin_activity()'::regprocedure) INTO v_def;
  v_def := replace(v_def,
    'IF TG_OP <> ''INSERT'' OR NOT (v_data ? ''user_id'')',
    'IF TG_OP <> ''INSERT'' OR TG_TABLE_NAME = ''user_roles'' OR NOT (v_data ? ''user_id'')');
  EXECUTE v_def;
END $$;