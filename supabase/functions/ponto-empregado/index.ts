import { sendDecisionEmail } from '../_shared/request-decision.ts';
import { notifyPontoWebhook } from '../_shared/ponto-webhook.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders as sdkCorsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { requestSchema } from './schema.ts';
import { recentRequestCutoff, requestInsert, requestTables } from './requests.ts';
import { normalizeLembretes, taskListSelect, withResponsavelNome, type TaskRow } from './tasks.ts';
import { addDay, dailySummary, dayBoundary, getAgentSecret, localDay, pairedHours, teamPresence, validSecret } from './rules.ts';

const corsHeaders = { ...sdkCorsHeaders, 'Access-Control-Allow-Headers': `${sdkCorsHeaders['Access-Control-Allow-Headers']}, x-agent-secret` };
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

// This shared secret grants administrative access; never use it in browser code.
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return response({ error: 'Método não permitido' }, 405);
  const secret = getAgentSecret(name => Deno.env.get(name));
  if (!secret) return response({ error: 'AGENT_SECRET não configurado' }, 503);
  if (!await validSecret(req.headers.get('x-agent-secret'), secret)) return response({ error: 'Unauthorized' }, 401);
  let body: unknown;
  try { body = await req.json(); } catch { return response({ error: 'JSON inválido' }, 400); }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return response({ error: 'Pedido inválido', details: parsed.error.issues.map(issue => ({ path: issue.path, message: issue.message })) }, 400);
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return response({ error: 'Serviço não configurado' }, 503);
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const input = parsed.data;
  // Fetch all pages, so large teams and long date ranges are not silently truncated.
  async function punches(from: string, to: string, userId?: string) {
    const rows: { id: string; user_id: string; tipo: 'entrada' | 'saida'; timestamp: string; status: string; localizacao: string | null }[] = [];
    for (let offset = 0; ; offset += 1000) {
      let query = db.from('ponto').select('id,user_id,tipo,timestamp,status,localizacao')
        .gte('timestamp', dayBoundary(from)).lt('timestamp', dayBoundary(addDay(to)))
        .order('timestamp').order('id').range(offset, offset + 999);
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (error) throw error;
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) return rows;
    }
  }
  async function profiles() {
    const rows: { id: string; nome: string }[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await db.from('profiles').select('id,nome').order('id').range(offset, offset + 999);
      if (error) throw error;
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) return rows;
    }
  }
  // The service-role client bypasses RLS, so task permissions are enforced here in code.
  async function isAdmin(userId: string) {
    const { data, error } = await db.from('user_roles').select('id').eq('user_id', userId).eq('role', 'admin').maybeSingle();
    if (error) throw error;
    return Boolean(data);
  }
  try {
    if ('params' in input && input.params && 'user_id' in input.params && ['criar_ferias', 'criar_falta', 'criar_horas_extra', 'criar_folga_trabalhada', 'ver_saldo_ferias', 'meus_pedidos', 'submeter_baixa'].includes(input.action)) {
      const { data: profile, error } = await db.from('profiles').select('id,saldo_ferias,nome').eq('id', input.params.user_id).maybeSingle();
      if (error) throw error;
      if (!profile) return response({ error: 'Utilizador não encontrado' }, 404);
      if (input.action === 'ver_saldo_ferias') return response({ data: { saldo_ferias: Number(profile.saldo_ferias) } });
      const insert = requestInsert(input);
      if (insert) {
        const { data, error: insertError } = await db.from(insert.table).insert(insert.values).select(insert.select).single();
        if (insertError) throw insertError;
        return response({ data });
      }
    }
    switch (input.action) {
      case 'listar_atividade': {
        // Authenticated by AGENT_SECRET; the agent restricts this to the manager.
        const p = input.params;
        let q = db.from('admin_activity_logs')
          .select('id,actor_nome,actor_tipo,acao,entidade,descricao,created_at')
          .order('created_at', { ascending: false }).limit(p.limit);
        const nome = p.actor_nome?.replace(/[%_]/g, '');
        if (nome) q = q.ilike('actor_nome', `%${nome}%`);
        if (p.actor_tipo) q = q.eq('actor_tipo', p.actor_tipo);
        if (p.acao) q = q.eq('acao', p.acao);
        if (p.entidade) q = q.eq('entidade', p.entidade);
        if (p.date_from) q = q.gte('created_at', `${p.date_from}T00:00:00Z`);
        if (p.date_to) q = q.lte('created_at', `${p.date_to}T23:59:59.999Z`);
        const { data, error } = await q;
        if (error) throw error;
        return response({ data: data ?? [], count: data?.length ?? 0 });
      }
      case 'minhas_baixas': {
        const { data, error } = await db.from('baixas_medicas')
          .select('id,data_inicio,data_fim,observacoes,status,created_at')
          .eq('user_id', input.params.user_id).order('data_inicio', { ascending: false }).order('id').limit(20);
        if (error) throw error;
        return response({ data: data ?? [] });
      }
      case 'baixas_pendentes': {
        // This administrative action is authenticated by AGENT_SECRET; the agent checks caller roles.
        const names = new Map((await profiles()).map(person => [person.id, person.nome]));
        const rows: Record<string, unknown>[] = [];
        for (let offset = 0; ; offset += 1000) {
          const { data, error } = await db.from('baixas_medicas')
            .select('id,data_inicio,data_fim,observacoes,user_id').eq('status', 'pendente')
            .order('created_at', { ascending: true }).order('id').range(offset, offset + 999);
          if (error) throw error;
          rows.push(...(data ?? []).map(row => ({ ...row, name: names.get(row.user_id) ?? '' })));
          if (!data || data.length < 1000) break;
        }
        return response({ data: rows });
      }
      case 'aprovar_baixa': {
        const { id, status } = input.params;
        // One conditional update prevents concurrent decisions from overwriting each other.
        // motivo is accepted by the contract; only status is changed, preserving employee observations.
        const { data, error } = await db.from('baixas_medicas').update({ status })
          .eq('id', id).eq('status', 'pendente').select('id,status,user_id').maybeSingle();
        if (error) throw error;
        if (!data) return response({ error: 'Baixa pendente não encontrada' }, 404);
        const { data: profile, error: profileError } = await db.from('profiles').select('nome').eq('id', data.user_id).maybeSingle();
        if (profileError) throw profileError;
        await sendDecisionEmail(db, 'baixa', data.id, input.params.motivo);
        return response({ data: { id: data.id, status: data.status, name: profile?.nome ?? '' } });
      }
      case 'registar_ponto': {
        const { user_id, tipo, localizacao } = input.params;
        const { data, error } = await db.rpc('agent_register_punch', { p_user_id: user_id, p_tipo: tipo, p_localizacao: localizacao ?? null });
        if (error) throw error;
        const { data: person } = await db.from('profiles').select('nome, email').eq('id', user_id).maybeSingle();
        await notifyPontoWebhook('ponto', { nome: person?.nome || person?.email || '', user_id, tipo, timestamp: data.timestamp });
        const hours = tipo === 'saida' ? pairedHours(await punches(localDay(data.timestamp), localDay(data.timestamp), user_id)) : undefined;
        return response({ data: { timestamp: data.timestamp, ...(hours !== undefined ? { horas_hoje: hours } : {}) } });
      }
      case 'ver_ponto': {
        const data = await punches(input.params.date, input.params.date, input.params.user_id);
        return response({ data, total_horas: pairedHours(data) });
      }
      case 'presenca_equipa': {
        const today = localDay(new Date().toISOString());
        const [team, records] = await Promise.all([profiles(), punches(today, today)]);
        return response({ data: teamPresence(team, records) });
      }
      case 'resumo_semana': {
        const { user_id, date_from, date_to } = input.params;
        return response({ data: dailySummary(await punches(date_from, date_to, user_id), date_from, date_to) });
      }
      case 'pedidos_pendentes':
      case 'meus_pedidos': {
        const team = await profiles();
        const names = new Map(team.map(person => [person.id, person.nome]));
        const cutoff = recentRequestCutoff();
        const entries = await Promise.all(requestTables.map(async table => {
          const rows: Record<string, unknown>[] = [];
          for (let offset = 0; ; offset += 1000) {
            let query = db.from(table).select('*');
            if (input.action === 'meus_pedidos') {
              query = query.eq('user_id', input.params.user_id).or(`status.eq.pendente,created_at.gte.${cutoff}`);
            } else {
              query = query.eq('status', 'pendente');
            }
            const { data, error } = await query.order('created_at', { ascending: input.action === 'pedidos_pendentes' }).order('id').range(offset, offset + 999);
            if (error) throw error;
            rows.push(...(data ?? []).map(row => ({ ...row, name: names.get(row.user_id) ?? '' })));
            if (!data || data.length < 1000) return [table, rows];
          }
        }));
        return response({ data: Object.fromEntries(entries) });
      }
      case 'aprovar_pedido': {
        const { tipo, id, status, motivo } = input.params;
        const { data, error } = await db.rpc('agent_decide_request', { p_tipo: tipo, p_id: id, p_status: status, p_motivo: motivo ?? null });
        if (error) throw error;
        const decisionTipo = ({ ferias: 'ferias', faltas: 'falta', horas_extra: 'horas_extra', folgas_trabalhadas: 'folga' } as const)[tipo];
        await sendDecisionEmail(db, decisionTipo, id, motivo);
        return response({ data });
      }
      case 'listar_tarefas': {
        const { user_id, incluir_concluidas } = input.params;
        const admin = await isAdmin(user_id);
        const rows: TaskRow[] = [];
        for (let offset = 0; ; offset += 1000) {
          let query = db.from('tarefas').select(taskListSelect).order('data_inicio').order('id').range(offset, offset + 999);
          if (!incluir_concluidas) query = query.is('concluida_em', null);
          if (!admin) query = query.eq('responsavel_id', user_id);
          const { data, error } = await query;
          if (error) throw error;
          rows.push(...(data ?? []));
          if (!data || data.length < 1000) break;
        }
        const names = new Map((await profiles()).map(person => [person.id, person.nome]));
        return response({ data: rows.map(row => withResponsavelNome(row, names)) });
      }
      case 'criar_tarefa': {
        const { user_id, titulo, descricao, data_inicio, responsavel_search, lembretes_dias } = input.params;
        if (!await isAdmin(user_id)) return response({ error: 'Só o gerente pode criar tarefas' }, 403);
        const { data: matches, error: searchError } = await db.from('profiles').select('id,nome').ilike('nome', `%${responsavel_search}%`).neq('id', user_id).order('nome').limit(10);
        if (searchError) throw searchError;
        if (!matches || matches.length === 0) return response({ error: 'Funcionário não encontrado' }, 404);
        if (matches.length > 1) return response({ error: 'Nome ambíguo', nomes: matches.map(match => match.nome) }, 400);
        const responsavel = matches[0];
        const { data, error: insertError } = await db.from('tarefas')
          .insert({ titulo, descricao: descricao ?? '', data_inicio, created_by: user_id, responsavel_id: responsavel.id, lembretes_dias: normalizeLembretes(lembretes_dias) })
          .select('id,titulo,data_inicio,responsavel_id').single();
        if (insertError) throw insertError;
        return response({ data: { ...data, responsavel_nome: responsavel.nome } });
      }
      case 'concluir_tarefa': {
        const { user_id, tarefa_id, tarefa_search } = input.params;
        let tarefa: { id: string; titulo: string; responsavel_id: string | null } | null = null;
        if (tarefa_id) {
          const { data, error } = await db.from('tarefas').select('id,titulo,responsavel_id').eq('id', tarefa_id).maybeSingle();
          if (error) throw error;
          tarefa = data;
        } else {
          const { data, error } = await db.from('tarefas').select('id,titulo,responsavel_id').ilike('titulo', `%${tarefa_search}%`).is('concluida_em', null).order('data_inicio').limit(10);
          if (error) throw error;
          if (!data || data.length === 0) return response({ error: 'Tarefa não encontrada' }, 404);
          if (data.length > 1) return response({ error: 'Ambíguo', tarefas: data.map(row => ({ id: row.id, titulo: row.titulo })) }, 400);
          tarefa = data[0];
        }
        if (!tarefa) return response({ error: 'Tarefa não encontrada' }, 404);
        if (tarefa.responsavel_id !== user_id && !await isAdmin(user_id)) return response({ error: 'Sem permissão para concluir esta tarefa' }, 403);
        const { data, error: updateError } = await db.from('tarefas')
          .update({ concluida_em: new Date().toISOString(), concluida_por: user_id })
          .eq('id', tarefa.id).is('concluida_em', null)
          .select('id,titulo,concluida_em').maybeSingle();
        if (updateError) throw updateError;
        if (!data) return response({ error: 'A tarefa já estava concluída' }, 409);
        return response({ data });
      }
      case 'apagar_tarefa': {
        const { user_id, tarefa_id } = input.params;
        if (!await isAdmin(user_id)) return response({ error: 'Só o gerente pode apagar tarefas' }, 403);
        const { error } = await db.from('tarefas').delete().eq('id', tarefa_id);
        if (error) throw error;
        return response({ deleted: true });
      }
    }
  } catch (error) {
    const problem = error as { code?: string; message?: string };
    if (problem.code === 'P0002') return response({ error: problem.message }, 404);
    if (problem.code === 'P0001') return response({ error: problem.message }, 409);
    if (problem.code === '22023') return response({ error: problem.message }, 400);
    if (problem.code === '23503') return response({ error: 'Utilizador não encontrado' }, 404);
    if (problem.code === '23514' || problem.code === '22003') return response({ error: 'Valores inválidos para o pedido' }, 400);
    return response({ error: 'Não foi possível processar o pedido' }, 500);
  }
});