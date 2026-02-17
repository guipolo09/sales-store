import { getDatabaseSync } from '../connection';
import { addDays, today } from '../../shared/utils/dateHelpers';

export type StatusCobranca = 'pendente' | 'pago' | 'vencido' | 'cancelado';

export interface Cobranca {
  id: number;
  venda_id: number;
  cliente_id: number | null;
  numero_parcela: number;
  total_parcelas: number;
  valor: number;
  valor_pago: number;
  data_vencimento: string;
  data_pagamento: string | null;
  status: StatusCobranca;
  observacao: string | null;
  created_at: string;
  updated_at: string;
}

export interface PagamentoRecebido {
  id: number;
  cobranca_id: number;
  valor: number;
  forma: string;
  observacao: string | null;
  created_at: string;
}

export const cobrancaRepository = {
  findAll(filtros?: { status?: StatusCobranca; clienteId?: number; dataInicio?: string; dataFim?: string }): Cobranca[] {
    const db = getDatabaseSync();
    let sql = 'SELECT * FROM cobrancas WHERE 1=1';
    const params: (string | number | null)[] = [];

    if (filtros?.status) {
      sql += ' AND status = ?';
      params.push(filtros.status);
    }
    if (filtros?.clienteId) {
      sql += ' AND cliente_id = ?';
      params.push(filtros.clienteId);
    }
    if (filtros?.dataInicio) {
      sql += ' AND date(data_vencimento) >= date(?)';
      params.push(filtros.dataInicio);
    }
    if (filtros?.dataFim) {
      sql += ' AND date(data_vencimento) <= date(?)';
      params.push(filtros.dataFim);
    }
    sql += ' ORDER BY data_vencimento ASC';
    return db.getAllSync<Cobranca>(sql, params);
  },

  findById(id: number): Cobranca | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Cobranca>('SELECT * FROM cobrancas WHERE id = ?', [id]);
  },

  findByVenda(vendaId: number): Cobranca[] {
    const db = getDatabaseSync();
    return db.getAllSync<Cobranca>(
      'SELECT * FROM cobrancas WHERE venda_id = ? ORDER BY numero_parcela',
      [vendaId]
    );
  },

  findByCliente(clienteId: number): Cobranca[] {
    const db = getDatabaseSync();
    return db.getAllSync<Cobranca>(
      'SELECT * FROM cobrancas WHERE cliente_id = ? ORDER BY data_vencimento ASC',
      [clienteId]
    );
  },

  findPendentes(): Cobranca[] {
    const db = getDatabaseSync();
    return db.getAllSync<Cobranca>(
      "SELECT * FROM cobrancas WHERE status IN ('pendente', 'vencido') ORDER BY data_vencimento ASC"
    );
  },

  findVencidas(): Cobranca[] {
    const db = getDatabaseSync();
    return db.getAllSync<Cobranca>(
      "SELECT * FROM cobrancas WHERE status = 'vencido' ORDER BY data_vencimento ASC"
    );
  },

  criarParcelasVenda(vendaId: number, clienteId: number, valorTotal: number, numParcelas: number): void {
    const db = getDatabaseSync();
    const valorParcela = Math.floor((valorTotal / numParcelas) * 100) / 100;
    const resto = Math.round((valorTotal - valorParcela * numParcelas) * 100) / 100;

    for (let i = 1; i <= numParcelas; i++) {
      const valor = i === numParcelas ? valorParcela + resto : valorParcela;
      const dataVencimento = addDays(today(), i * 30);

      db.runSync(
        `INSERT INTO cobrancas (venda_id, cliente_id, numero_parcela, total_parcelas, valor, data_vencimento)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [vendaId, clienteId, i, numParcelas, valor, dataVencimento]
      );
    }
  },

  registrarPagamentoTotal(id: number, forma: string): void {
    const db = getDatabaseSync();
    const cobranca = this.findById(id);
    if (!cobranca) throw new Error('Cobranca nao encontrada');

    const valorRestante = cobranca.valor - cobranca.valor_pago;

    db.runSync(
      'INSERT INTO pagamentos_recebidos (cobranca_id, valor, forma) VALUES (?, ?, ?)',
      [id, valorRestante, forma]
    );

    db.runSync(
      `UPDATE cobrancas SET valor_pago = valor, data_pagamento = date('now','localtime'), status = 'pago', updated_at = datetime('now','localtime') WHERE id = ?`,
      [id]
    );
  },

  registrarPagamentoParcial(id: number, valor: number, forma: string, observacao?: string): void {
    const db = getDatabaseSync();
    const cobranca = this.findById(id);
    if (!cobranca) throw new Error('Cobranca nao encontrada');

    db.runSync(
      'INSERT INTO pagamentos_recebidos (cobranca_id, valor, forma, observacao) VALUES (?, ?, ?, ?)',
      [id, valor, forma, observacao ?? null]
    );

    const novoValorPago = cobranca.valor_pago + valor;
    if (novoValorPago >= cobranca.valor) {
      db.runSync(
        `UPDATE cobrancas SET valor_pago = ?, data_pagamento = date('now','localtime'), status = 'pago', updated_at = datetime('now','localtime') WHERE id = ?`,
        [novoValorPago, id]
      );
    } else {
      db.runSync(
        "UPDATE cobrancas SET valor_pago = ?, updated_at = datetime('now','localtime') WHERE id = ?",
        [novoValorPago, id]
      );
    }
  },

  getPagamentos(cobrancaId: number): PagamentoRecebido[] {
    const db = getDatabaseSync();
    return db.getAllSync<PagamentoRecebido>(
      'SELECT * FROM pagamentos_recebidos WHERE cobranca_id = ? ORDER BY created_at DESC',
      [cobrancaId]
    );
  },

  atualizarStatusVencidos(): void {
    const db = getDatabaseSync();
    db.runSync(
      `UPDATE cobrancas SET status = 'vencido', updated_at = datetime('now','localtime')
       WHERE status = 'pendente' AND date(data_vencimento) < date('now','localtime') AND valor_pago < valor`
    );
  },

  getResumoPendentes(): { quantidade: number; valorTotal: number; vencidas: number; valorVencido: number } {
    const db = getDatabaseSync();
    const result = db.getFirstSync<{ quantidade: number; valorTotal: number; vencidas: number; valorVencido: number }>(
      `SELECT
        COUNT(CASE WHEN status IN ('pendente','vencido') THEN 1 END) as quantidade,
        COALESCE(SUM(CASE WHEN status IN ('pendente','vencido') THEN valor - valor_pago ELSE 0 END), 0) as valorTotal,
        COUNT(CASE WHEN status = 'vencido' THEN 1 END) as vencidas,
        COALESCE(SUM(CASE WHEN status = 'vencido' THEN valor - valor_pago ELSE 0 END), 0) as valorVencido
       FROM cobrancas`
    );
    return result ?? { quantidade: 0, valorTotal: 0, vencidas: 0, valorVencido: 0 };
  },
};
