import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { z } from 'npm:zod@3.25.76'
import { sendDecisionEmail } from '../_shared/request-decision.ts'

const Body = z.object({
  tipo: z.enum(['ferias', 'falta', 'baixa', 'horas_extra', 'folga', 'ponto']),
  id: z.string().uuid(),
  motivo: z.string().max(500).optional(),
})
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const token = req.headers.get('Authorization')?.replace('Bearer ', '')
  if (!token) return json({ error: 'Unauthorized' }, 401)
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: auth, error } = await db.auth.getUser(token)
  if (error || !auth.user) return json({ error: 'Unauthorized' }, 401)
  const { data: isAdmin } = await db.rpc('is_manager', { _user_id: auth.user.id })
  if (!isAdmin) return json({ error: 'Forbidden' }, 403)
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
  return json(await sendDecisionEmail(db, parsed.data.tipo, parsed.data.id, parsed.data.motivo))
})
