import { getDatabaseSync } from '../connection';
import { addDays, addMonths, addYears, today } from '../../shared/utils/dateHelpers';

export type StatusDespesa = 'pendente' | 'pago' | 'vencido';
export type Recorrencia = 'unica' | 'semanal' | 'mensal' | 'anual';

export interface Despesa {
  id: number;
  descricao: string;
  categoria_id: number | null;
  fornecedor_id: number | null;
  valor: number;
  data_vencimento: string;
  data_pagamento: string | null;
  recorrencia: Recorrencia;
  status: StatusDespesa;
  observacao: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoriaDespesa {
  id: number;
  nome: string;
}

export interface Fornecedor {
  id: number;
  nome: string;
  telefone: string | null;
  email: string | null;
  cnpj: string | null;
  observacao: string | null;
  created_at: string;
}

export interface CreateDespesaDTO {
  descricao: string;
  categoria_id?: number;
  fornecedor_id?: number;
  valor: number;
  data_vencimento: string;
  recorrencia?: Recorrencia;
  observacao?: string;
}

export interface CreateFornecedorDTO {
  nome: string;
  telefone?: string;
  email?: string;
  cnpj?: string;
  observacao?: string;
}

export const despesaRepository = {
  findAll(filtros?: { status?: StatusDespesa; categoriaId?: number; fornecedorId?: number; dataInicio?: string; dataFim?: string }): Despesa[] {
    const db = getDatabaseSync();
    let sql = 'SELECT * FROM despesas WHERE 1=1';
    const params: (string | number | null)[] = [];

    if (filtros?.status) { sql += ' AND status = ?'; params.push(filtros.status); }
    if (filtros?.categoriaId) { sql += ' AND categoria_id = ?'; params.push(filtros.categoriaId); }
    if (filtros?.fornecedorId) { sql += ' AND fornecedor_id = ?'; params.push(filtros.fornecedorId); }
    if (filtros?.dataInicio) { sql += ' AND date(data_vencimento) >= date(?)'; params.push(filtros.dataInicio); }
    if (filtros?.dataFim) { sql += ' AND date(data_vencimento) <= date(?)'; params.push(filtros.dataFim); }

    sql += ' ORDER BY data_vencimento ASC';
    return db.getAllSync<Despesa>(sql, params);
  },

  findById(id: number): Despesa | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Despesa>('SELECT * FROM despesas WHERE id = ?', [id]);
  },

  findProximasVencer(dias: number): Despesa[] {
    const db = getDatabaseSync();
    const limite = addDays(today(), dias);
    return db.getAllSync<Despesa>(
      "SELECT * FROM despesas WHERE status = 'pendente' AND date(data_vencimento) BETWEEN date('now','localtime') AND date(?) ORDER BY data_vencimento ASC",
      [limite]
    );
  },

  create(data: CreateDespesaDTO): number {
    const db = getDatabaseSync();
    const result = db.runSync(
      `INSERT INTO despesas (descricao, categoria_id, fornecedor_id, valor, data_vencimento, recorrencia, observacao)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.descricao, data.categoria_id ?? null, data.fornecedor_id ?? null, data.valor, data.data_vencimento, data.recorrencia ?? 'unica', data.observacao ?? null]
    );
    return result.lastInsertRowId;
  },

  update(id: number, data: Partial<CreateDespesaDTO>): void {
    const db = getDatabaseSync();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.descricao !== undefined) { fields.push('descricao = ?'); values.push(data.descricao); }
    if (data.categoria_id !== undefined) { fields.push('categoria_id = ?'); values.push(data.categoria_id); }
    if (data.fornecedor_id !== undefined) { fields.push('fornecedor_id = ?'); values.push(data.fornecedor_id); }
    if (data.valor !== undefined) { fields.push('valor = ?'); values.push(data.valor); }
    if (data.data_vencimento !== undefined) { fields.push('data_vencimento = ?'); values.push(data.data_vencimento); }
    if (data.recorrencia !== undefined) { fields.push('recorrencia = ?'); values.push(data.recorrencia); }
    if (data.observacao !== undefined) { fields.push('observacao = ?'); values.push(data.observacao); }

    if (fields.length === 0) return;
    fields.push("updated_at = datetime('now','localtime')");
    values.push(id);
    db.runSync(`UPDATE despesas SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete(id: number): void {
    const db = getDatabaseSync();
    db.runSync('DELETE FROM despesas WHERE id = ?', [id]);
  },

  marcarComoPaga(id: number): void {
    const db = getDatabaseSync();
    db.runSync(
      "UPDATE despesas SET status = 'pago', data_pagamento = date('now','localtime'), updated_at = datetime('now','localtime') WHERE id = ?",
      [id]
    );
  },

  criarProximaRecorrente(id: number): number {
    const despesa = this.findById(id);
    if (!despesa) throw new Error('Despesa nao encontrada');

    let proximaData: string;
    switch (despesa.recorrencia) {
      case 'semanal': proximaData = addDays(despesa.data_vencimento, 7); break;
      case 'mensal': proximaData = addMonths(despesa.data_vencimento, 1); break;
      case 'anual': proximaData = addYears(despesa.data_vencimento, 1); break;
      default: throw new Error('Despesa nao e recorrente');
    }

    return this.create({
      descricao: despesa.descricao,
      categoria_id: despesa.categoria_id ?? undefined,
      fornecedor_id: despesa.fornecedor_id ?? undefined,
      valor: despesa.valor,
      data_vencimento: proximaData,
      recorrencia: despesa.recorrencia,
      observacao: despesa.observacao ?? undefined,
    });
  },

  atualizarStatusVencidos(): void {
    const db = getDatabaseSync();
    db.runSync(
      `UPDATE despesas SET status = 'vencido', updated_at = datetime('now','localtime')
       WHERE status = 'pendente' AND date(data_vencimento) < date('now','localtime') AND data_pagamento IS NULL`
    );
  },

  getResumoPendentes(): { pendentes: number; valorPendente: number; vencidas: number; valorVencido: number } {
    const db = getDatabaseSync();
    const result = db.getFirstSync<{ pendentes: number; valorPendente: number; vencidas: number; valorVencido: number }>(
      `SELECT
        COUNT(CASE WHEN status = 'pendente' THEN 1 END) as pendentes,
        COALESCE(SUM(CASE WHEN status = 'pendente' THEN valor ELSE 0 END), 0) as valorPendente,
        COUNT(CASE WHEN status = 'vencido' THEN 1 END) as vencidas,
        COALESCE(SUM(CASE WHEN status = 'vencido' THEN valor ELSE 0 END), 0) as valorVencido
       FROM despesas`
    );
    return result ?? { pendentes: 0, valorPendente: 0, vencidas: 0, valorVencido: 0 };
  },
};

export const categoriaDespesaRepository = {
  findAll(): CategoriaDespesa[] {
    const db = getDatabaseSync();
    return db.getAllSync<CategoriaDespesa>('SELECT * FROM categorias_despesa ORDER BY nome');
  },

  create(nome: string): number {
    const db = getDatabaseSync();
    const result = db.runSync('INSERT INTO categorias_despesa (nome) VALUES (?)', [nome]);
    return result.lastInsertRowId;
  },

  update(id: number, nome: string): void {
    const db = getDatabaseSync();
    db.runSync('UPDATE categorias_despesa SET nome = ? WHERE id = ?', [nome, id]);
  },

  delete(id: number): void {
    const db = getDatabaseSync();
    db.runSync('DELETE FROM categorias_despesa WHERE id = ?', [id]);
  },
};

export const fornecedorRepository = {
  findAll(filtro?: string): Fornecedor[] {
    const db = getDatabaseSync();
    if (filtro) {
      return db.getAllSync<Fornecedor>(
        'SELECT * FROM fornecedores WHERE nome LIKE ? ORDER BY nome',
        [`%${filtro}%`]
      );
    }
    return db.getAllSync<Fornecedor>('SELECT * FROM fornecedores ORDER BY nome');
  },

  findById(id: number): Fornecedor | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Fornecedor>('SELECT * FROM fornecedores WHERE id = ?', [id]);
  },

  create(data: CreateFornecedorDTO): number {
    const db = getDatabaseSync();
    const result = db.runSync(
      'INSERT INTO fornecedores (nome, telefone, email, cnpj, observacao) VALUES (?, ?, ?, ?, ?)',
      [data.nome, data.telefone ?? null, data.email ?? null, data.cnpj ?? null, data.observacao ?? null]
    );
    return result.lastInsertRowId;
  },

  update(id: number, data: Partial<CreateFornecedorDTO>): void {
    const db = getDatabaseSync();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.nome !== undefined) { fields.push('nome = ?'); values.push(data.nome); }
    if (data.telefone !== undefined) { fields.push('telefone = ?'); values.push(data.telefone); }
    if (data.email !== undefined) { fields.push('email = ?'); values.push(data.email); }
    if (data.cnpj !== undefined) { fields.push('cnpj = ?'); values.push(data.cnpj); }
    if (data.observacao !== undefined) { fields.push('observacao = ?'); values.push(data.observacao); }

    if (fields.length === 0) return;
    values.push(id);
    db.runSync(`UPDATE fornecedores SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete(id: number): void {
    const db = getDatabaseSync();
    db.runSync('DELETE FROM fornecedores WHERE id = ?', [id]);
  },
};
