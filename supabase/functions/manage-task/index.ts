import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { isTaskManager, canCompleteTask, canEditTask } from '../_shared/task-rules/permissions.ts';
import { keptProcessed } from '../_shared/task-rules/index.ts';
import { sendTaskEvent } from '../_shared/task-rules/email.ts';
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => !Number.isNaN(Date.parse(v)) && new Date(`${v}T12:00:00Z`).toISOString().slice(0,10) === v);
const remDays = z.array(z.union([z.literal(2),z.literal(7),z.literal(15),z.literal(30)])).min(1).max(4);
const schema = z.discriminatedUnion('action',[
 z.object({action:z.literal('create'),titulo:z.string().trim().min(1).max(200),descricao:z.string().trim().max(2000).default(''),data_inicio:date,responsavel_id:z.string().uuid(),lembretes_dias:remDays}),
 z.object({action:z.literal('update'),id:z.string().uuid(),titulo:z.string().trim().min(1).max(200).optional(),descricao:z.string().trim().max(2000).optional(),data_inicio:date.optional(),responsavel_id:z.string().uuid().optional(),lembretes_dias:remDays.optional()}),
 z.object({action:z.literal('complete'),id:z.string().uuid()}),
 z.object({action:z.literal('delete'),id:z.string().uuid()}),
]);
const reply = (data:unknown,status=200) => new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
Deno.serve(async req => {
 if(req.method === 'OPTIONS') return new Response('ok',{headers:corsHeaders});
 if(req.method !== 'POST') return reply({error:'Método não permitido'},405);
 try {
 const url=Deno.env.get('SUPABASE_URL'), key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!url || !key) return reply({error:'Serviço indisponível'},500);
 const client=createClient(url,key);
 const token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'');
 if(!token) return reply({error:'Sessão necessária'},401);
 const {data:auth,error:authError}=await client.auth.getUser(token);
 if(authError || !auth.user) return reply({error:'Sessão inválida'},401);
 const {data:role,error:roleError}=await client.from('user_roles').select('role').eq('user_id',auth.user.id).eq('role','admin').maybeSingle();
 if(roleError) return reply({error:'Não foi possível confirmar permissões'},500);
 const {data:taskArea}=await client.from('user_area_permissions').select('id').eq('user_id',auth.user.id).eq('area','tarefas').maybeSingle();
 const manager=isTaskManager(auth.user.email, Boolean(role), Boolean(taskArea));
 const audit=async(acao:'criou'|'editou'|'concluiu'|'eliminou',descricao:string,registoId:string)=>{
  try {
   await client.rpc('registar_atividade_admin',{p_acao:acao,p_entidade:'tarefas',p_descricao:descricao,p_registo_id:registoId,p_actor_id:auth.user.id});
  } catch { /* O histórico não pode impedir a ação principal. */ }
 };
 const parsed=schema.safeParse(await req.json());
 if(!parsed.success) return reply({error:'Dados da tarefa inválidos'},400);
 const input=parsed.data;
 if(input.action!=='complete' && !manager) return reply({error:'Só o gerente pode criar, editar ou eliminar tarefas'},403);
 if(input.action==='create') {
 const {data:employee,error:employeeError}=await client.from('profiles').select('id,nome,email').eq('id',input.responsavel_id).single();
 if(employeeError || !employee) return reply({error:'Funcionário não encontrado'},400);
 const {action,...fields}=input;
 const {data,error}=await client.from('tarefas').insert({...fields,lembretes_dias:[...new Set(fields.lembretes_dias)].sort((a,b)=>a-b),created_by:auth.user.id}).select('*').single();
 if(error) throw error;
 await audit('criou',`criou a tarefa "${data.titulo}" para ${employee.nome || employee.email}.`,data.id);
 return reply({data});
 }
 if(input.action==='update') {
 const {data:current,error:currentError}=await client.from('tarefas').select('*').eq('id',input.id).single();
 if(currentError || !current) return reply({error:'Tarefa não encontrada'},404);
 if(!canEditTask(current)) return reply({error:'Tarefas concluídas não podem ser editadas'},400);
 if(input.responsavel_id) {
  const {data:emp,error:empErr}=await client.from('profiles').select('id,nome,email').eq('id',input.responsavel_id).single();
  if(empErr || !emp) return reply({error:'Funcionário não encontrado'},400);
 }
 const newDias=input.lembretes_dias ? [...new Set(input.lembretes_dias)].sort((a,b)=>a-b) : current.lembretes_dias;
 const updates:Record<string,unknown>={};
 if(input.titulo!==undefined) updates.titulo=input.titulo;
 if(input.descricao!==undefined) updates.descricao=input.descricao;
 if(input.data_inicio!==undefined) updates.data_inicio=input.data_inicio;
 if(input.responsavel_id!==undefined) updates.responsavel_id=input.responsavel_id;
 if(input.lembretes_dias!==undefined){updates.lembretes_dias=newDias;updates.lembretes_processados=keptProcessed(current.lembretes_processados,newDias);}
 const {data,error}=await client.from('tarefas').update(updates).eq('id',input.id).is('concluida_em',null).select('*').single();
 if(error) throw error;
 await audit('editou',`editou a tarefa "${data.titulo}".`,data.id);
 return reply({data});
 }
 if(input.action==='delete') {
 const {data:existingTask}=await client.from('tarefas').select('titulo').eq('id',input.id).maybeSingle();
 const {error}=await client.from('tarefas').delete().eq('id',input.id);
 if(error) throw error;
 await audit('eliminou',`eliminou a tarefa "${existingTask?.titulo || input.id}".`,input.id);
 return reply({deleted:true});
 }
 const {data:existing,error:existingError}=await client.from('tarefas').select('responsavel_id').eq('id',input.id).single();
 if(existingError || !existing) return reply({error:'Tarefa não encontrada'},404);
 if(!canCompleteTask(auth.user.id,manager,existing.responsavel_id)) return reply({error:'Não pode concluir esta tarefa'},403);
 const {error:completeError}=await client.from('tarefas').update({concluida_em:new Date().toISOString(),concluida_por:auth.user.id}).eq('id',input.id).is('concluida_em',null);
 if(completeError) throw completeError;
 const {data:task,error}=await client.from('tarefas').select('*').eq('id',input.id).single();
 if(error) return reply({error:'Tarefa não encontrada'},404);
 let email=task.conclusao_email_estado;
 if(email==='pendente') {
  try {
   const {data:employee,error:employeeError}=await client.from('profiles').select('email').eq('id',task.responsavel_id).single();
   if(employeeError) throw employeeError;
   const result=await sendTaskEvent(task,employee?.email ?? null);
   email=result.sent ? 'enviado' : 'suprimido';
   const {error:saveError}=await client.from('tarefas').update({conclusao_email_estado:email}).eq('id',task.id);
   if(saveError) throw saveError;
  } catch { email='pendente'; }
 }
 if(manager) await audit('concluiu',`concluiu a tarefa "${task.titulo}".`,task.id);
 return reply({data:{...task,conclusao_email_estado:email},email});
 } catch { return reply({error:'Não foi possível guardar a tarefa'},500); }
});
