export type ManagerArea = 'painel' | 'folgas' | 'ferias' | 'relatorios' | 'documentos' | 'tarefas' | 'avisos' | 'atividade';

/** Admin pages a delegated manager can open, keyed by route. Pages not listed are admin-only. */
export const AREA_BY_URL: Record<string, ManagerArea> = {
  '/admin': 'painel',
  '/admin/folgas-trabalhadas': 'folgas',
  '/admin/ferias': 'ferias',
  '/admin/relatorios': 'relatorios',
  '/admin/documentos': 'documentos',
  '/admin/tarefas': 'tarefas',
  '/admin/avisos': 'avisos',
  '/admin/atividade': 'atividade',
};

export function canOpenAdminPage(url: string, isAdmin: boolean, areas: string[]): boolean {
  if (isAdmin) return true;
  const area = AREA_BY_URL[url];
  return !!area && areas.includes(area);
}
