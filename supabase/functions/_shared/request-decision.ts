import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'
import { sendTemplateEmail } from './transactional-email-templates/send-email.ts'

export type DecisionTipo = 'ferias' | 'falta' | 'baixa' | 'horas_extra' | 'folga' | 'ponto'

const tables: Record<DecisionTipo, string> = {
  ferias: 'ferias', falta: 'faltas', baixa: 'baixas_medicas', horas_extra: 'horas_extra', folga: 'folgas_trabalhadas', ponto: 'ponto',
}
const labels: Record<DecisionTipo, string> = {
  ferias: 'pedido de férias', falta: 'justificação de falta', baixa: 'pedido de baixa médica',
  horas_extra: 'pedido de horas extra', folga: 'pedido de folga trabalhada', ponto: 'pedido de registo de ponto',
}
const pt = (d: string) => d.split('-').reverse().join('/')

/** Emails the employee once per decision; never throws so the decision itself is never affected. */
export async function sendDecisionEmail(db: SupabaseClient, tipo: DecisionTipo, id: string, motivo?: string) {
  try {
    const { data: row } = await db.from(tables[tipo]).select('*').eq('id', id).maybeSingle()
    if (!row || (row.status !== 'aprovado' && row.status !== 'rejeitado')) return { sent: false, reason: 'not_decided' }
    const { data: person } = await db.from('profiles').select('nome, email').eq('id', row.user_id).maybeSingle()
    if (!person?.email) return { sent: false, reason: 'no_email' }
    let periodo = '', detalhe = ''
    if (tipo === 'ferias' || tipo === 'baixa') periodo = row.data_inicio === row.data_fim ? pt(row.data_inicio) : `${pt(row.data_inicio)} a ${pt(row.data_fim)}`
    else if (tipo === 'ponto') {
      const t = new Date(row.timestamp)
      periodo = t.toLocaleDateString('pt-PT', { timeZone: 'Atlantic/Madeira' })
      detalhe = `${row.tipo === 'entrada' ? 'Entrada' : 'Saída'} às ${t.toLocaleTimeString('pt-PT', { timeZone: 'Atlantic/Madeira', hour: '2-digit', minute: '2-digit' })}`
    } else {
      periodo = pt(row.data)
      if (tipo === 'horas_extra') detalhe = `${Math.floor(row.minutos_extra / 60)}h ${row.minutos_extra % 60}m`
      if (tipo === 'folga') detalhe = `${row.horas}h (${row.tipo_dia})`
    }
    return await sendTemplateEmail('request-decision', person.email, {
      templateData: { label: labels[tipo], nome: person.nome || undefined, status: row.status, periodo, detalhe: detalhe || undefined, motivo: motivo || undefined },
      idempotencyKey: `decision-${tipo}-${id}-${row.status}`,
    })
  } catch (e) {
    console.error('decision email failed', e)
    return { sent: false, reason: 'send_failed' }
  }
}
