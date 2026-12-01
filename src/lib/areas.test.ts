import { describe, expect, it } from 'vitest';
import { canOpenAdminPage } from './areas';

describe('canOpenAdminPage', () => {
  const sabrina = ['painel', 'folgas', 'ferias', 'relatorios', 'documentos', 'tarefas', 'avisos', 'atividade'];
  it('delegated user opens granted areas', () => expect(canOpenAdminPage('/admin/ferias', false, sabrina)).toBe(true));
  it('delegated user cannot open Equipa, Ponto, Horas Extra or Aprovações', () => {
    for (const url of ['/admin/equipa', '/admin/ponto', '/admin/horas-extra', '/admin/aprovacoes']) expect(canOpenAdminPage(url, false, sabrina)).toBe(false);
  });
  it('employee without areas opens nothing', () => expect(canOpenAdminPage('/admin', false, [])).toBe(false));
  it('admin opens everything', () => expect(canOpenAdminPage('/admin/equipa', true, [])).toBe(true));
});
