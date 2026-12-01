CREATE TABLE public.user_area_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  area text NOT NULL CHECK (area IN ('painel','folgas','ferias','relatorios','documentos','tarefas','avisos','atividade')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, area)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_area_permissions TO authenticated;
GRANT ALL ON public.user_area_permissions TO service_role;
ALTER TABLE public.user_area_permissions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_area(_user_id uuid, _area text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_area_permissions WHERE user_id = _user_id AND area = _area)
$$;
CREATE OR REPLACE FUNCTION public.is_manager(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_admin(_user_id) OR EXISTS (SELECT 1 FROM public.user_area_permissions WHERE user_id = _user_id)
$$;

CREATE POLICY "Admins manage area permissions" ON public.user_area_permissions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Users read own area permissions" ON public.user_area_permissions FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Delegated read profiles" ON public.profiles FOR SELECT TO authenticated USING (public.is_manager(auth.uid()));
CREATE POLICY "Delegated read ponto" ON public.ponto FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'painel') OR public.has_area(auth.uid(),'relatorios'));
CREATE POLICY "Delegated read faltas" ON public.faltas FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'painel') OR public.has_area(auth.uid(),'relatorios'));
CREATE POLICY "Delegated read baixas" ON public.baixas_medicas FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'painel') OR public.has_area(auth.uid(),'relatorios'));
CREATE POLICY "Delegated read horas_extra" ON public.horas_extra FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'painel') OR public.has_area(auth.uid(),'relatorios'));
CREATE POLICY "Delegated read ferias" ON public.ferias FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'ferias') OR public.has_area(auth.uid(),'painel') OR public.has_area(auth.uid(),'relatorios'));
CREATE POLICY "Delegated read folgas" ON public.folgas_trabalhadas FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'folgas') OR public.has_area(auth.uid(),'painel') OR public.has_area(auth.uid(),'relatorios'));

CREATE POLICY "Delegated manage ferias" ON public.ferias FOR UPDATE TO authenticated USING (public.has_area(auth.uid(),'ferias') AND user_id <> auth.uid()) WITH CHECK (public.has_area(auth.uid(),'ferias') AND user_id <> auth.uid());
CREATE POLICY "Delegated delete ferias" ON public.ferias FOR DELETE TO authenticated USING (public.has_area(auth.uid(),'ferias') AND user_id <> auth.uid());
CREATE POLICY "Delegated update balance" ON public.profiles FOR UPDATE TO authenticated USING (public.has_area(auth.uid(),'ferias') AND id <> auth.uid()) WITH CHECK (public.has_area(auth.uid(),'ferias') AND id <> auth.uid());
CREATE POLICY "Delegated manage folgas" ON public.folgas_trabalhadas FOR UPDATE TO authenticated USING (public.has_area(auth.uid(),'folgas') AND user_id <> auth.uid()) WITH CHECK (public.has_area(auth.uid(),'folgas') AND user_id <> auth.uid());
CREATE POLICY "Delegated delete folgas" ON public.folgas_trabalhadas FOR DELETE TO authenticated USING (public.has_area(auth.uid(),'folgas') AND user_id <> auth.uid());

CREATE POLICY "Delegated manage documents" ON public.documentos FOR ALL TO authenticated USING (public.has_area(auth.uid(),'documentos') OR public.has_area(auth.uid(),'avisos')) WITH CHECK (public.has_area(auth.uid(),'documentos') OR public.has_area(auth.uid(),'avisos'));
CREATE POLICY "Delegated manage categories" ON public.documento_categorias FOR ALL TO authenticated USING (public.has_area(auth.uid(),'documentos')) WITH CHECK (public.has_area(auth.uid(),'documentos'));
CREATE POLICY "Delegated manage subcategories" ON public.documento_subcategorias FOR ALL TO authenticated USING (public.has_area(auth.uid(),'documentos')) WITH CHECK (public.has_area(auth.uid(),'documentos'));
CREATE POLICY "Delegated manage document permissions" ON public.documento_permissoes FOR ALL TO authenticated USING (public.has_area(auth.uid(),'documentos')) WITH CHECK (public.has_area(auth.uid(),'documentos'));
CREATE POLICY "Delegated upload company docs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'company_docs' AND public.has_area(auth.uid(),'documentos'));
CREATE POLICY "Delegated delete company docs" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'company_docs' AND public.has_area(auth.uid(),'documentos'));

CREATE POLICY "Delegated read activity" ON public.admin_activity_logs FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'atividade'));
CREATE POLICY "Delegated read tasks" ON public.tarefas FOR SELECT TO authenticated USING (public.has_area(auth.uid(),'tarefas'));

DO $do$
BEGIN
  EXECUTE replace(pg_get_functiondef('public.registar_atividade_admin(text,text,text,text,jsonb,uuid)'::regprocedure), 'public.is_admin(v_actor)', 'public.is_manager(v_actor)');
  EXECUTE replace(pg_get_functiondef('public.track_admin_activity()'::regprocedure), 'v_is_admin := public.is_admin(v_actor);', 'v_is_admin := public.is_manager(v_actor);');
  EXECUTE replace(pg_get_functiondef('public.rename_document_category(text,text)'::regprocedure), 'IF NOT public.is_admin() THEN', 'IF NOT (public.is_admin() OR public.has_area(auth.uid(),''documentos'')) THEN');
END $do$;

INSERT INTO public.user_area_permissions (user_id, area)
SELECT '561cd0f6-ae39-4d67-87d2-d7869e7a7dd3'::uuid, a
FROM unnest(ARRAY['painel','folgas','ferias','relatorios','documentos','tarefas','avisos','atividade']) a
WHERE EXISTS (SELECT 1 FROM public.profiles WHERE id = '561cd0f6-ae39-4d67-87d2-d7869e7a7dd3')
ON CONFLICT DO NOTHING;