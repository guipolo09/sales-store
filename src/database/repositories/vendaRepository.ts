import { getDatabaseSync } from '../connection';
import { movimentacaoRepository } from './movimentacaoRepository';

export type FormaPagamento = 'dinheiro' | 'pix' | 'cartao_credito' | 'cartao_debito' | 'fiado';
export type StatusVenda = 'concluida' | 'cancelada';

export interface Venda {
  id: number;
  cliente_id: number | null;
  subtotal: number;
  desconto: number;
  total: number;
  forma_pagamento: FormaPagamento;
  parcelas: number;
  status: StatusVenda;
  observacoes: string | null;
  created_at: string;
}

export interface ItemVenda {
  id: number;
  venda_id: number;
  produto_id: number | null;
  produto_nome: string;
  quantidade: number;
  preco_unitario: number;
  desconto_item: number;
  subtotal: number;
}

export interface VendaCompleta extends Venda {
  itens: ItemVenda[];
  cliente_nome?: string;
}

export interface CreateVendaDTO {
  cliente_id?: number;
  subtotal: number;
  desconto: number;
  total: number;
  forma_pagamento: FormaPagamento;
  parcelas: number;
  observacoes?: string;
}

export interface CreateItemVendaDTO {
  produto_id: number;
  produto_nome: string;
  quantidade: number;
  preco_unitario: number;
  desconto_item: number;
  subtotal: number;
}

export const vendaRepository = {
  findAll(filtros?: { dataInicio?: string; dataFim?: string; clienteId?: number; status?: StatusVenda }): Venda[] {
    const db = getDatabaseSync();
    let sql = 'SELECT * FROM vendas WHERE 1=1';
    const params: (string | number | null)[] = [];

    if (filtros?.dataInicio) {
      sql += ' AND date(created_at) >= date(?)';
      params.push(filtros.dataInicio);
    }
    if (filtros?.dataFim) {
      sql += ' AND date(created_at) <= date(?)';
      params.push(filtros.dataFim);
    }
    if (filtros?.clienteId) {
      sql += ' AND cliente_id = ?';
      params.push(filtros.clienteId);
    }
    if (filtros?.status) {
      sql += ' AND status = ?';
      params.push(filtros.status);
    }
    sql += ' ORDER BY created_at DESC';
    return db.getAllSync<Venda>(sql, params);
  },

  findById(id: number): Venda | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Venda>('SELECT * FROM vendas WHERE id = ?', [id]);
  },

  getWithItems(id: number): VendaCompleta | null {
    const db = getDatabaseSync();
    const venda = db.getFirstSync<Venda & { cliente_nome: string | null }>(
      `SELECT v.*, c.nome as cliente_nome
       FROM vendas v
       LEFT JOIN clientes c ON c.id = v.cliente_id
       WHERE v.id = ?`,
      [id]
    );
    if (!venda) return null;

    const itens = db.getAllSync<ItemVenda>(
      'SELECT * FROM itens_venda WHERE venda_id = ?',
      [id]
    );

    return { ...venda, itens, cliente_nome: venda.cliente_nome ?? undefined };
  },

  findByCliente(clienteId: number): Venda[] {
    const db = getDatabaseSync();
    return db.getAllSync<Venda>(
      "SELECT * FROM vendas WHERE cliente_id = ? AND status = 'concluida' ORDER BY created_at DESC",
      [clienteId]
    );
  },

  create(data: CreateVendaDTO, itens: CreateItemVendaDTO[]): number {
    const db = getDatabaseSync();

    const vendaResult = db.runSync(
      `INSERT INTO vendas (cliente_id, subtotal, desconto, total, forma_pagamento, parcelas, observacoes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.cliente_id ?? null,
        data.subtotal,
        data.desconto,
        data.total,
        data.forma_pagamento,
        data.parcelas,
        data.observacoes ?? null,
      ]
    );
    const vendaId = vendaResult.lastInsertRowId;

    for (const item of itens) {
      db.runSync(
        `INSERT INTO itens_venda (venda_id, produto_id, produto_nome, quantidade, preco_unitario, desconto_item, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [vendaId, item.produto_id, item.produto_nome, item.quantidade, item.preco_unitario, item.desconto_item, item.subtotal]
      );

      movimentacaoRepository.registrarSaida(item.produto_id, item.quantidade, 'venda', vendaId);
    }

    return vendaId;
  },

  cancelar(id: number): void {
    const db = getDatabaseSync();
    const venda = this.getWithItems(id);
    if (!venda) throw new Error('Venda nao encontrada');
    if (venda.status === 'cancelada') throw new Error('Venda ja cancelada');

    const diffDays = Math.floor(
      (Date.now() - new Date(venda.created_at).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays > 7) throw new Error('So e possivel cancelar vendas dos ultimos 7 dias');

    db.runSync("UPDATE vendas SET status = 'cancelada' WHERE id = ?", [id]);

    for (const item of venda.itens) {
      if (item.produto_id) {
        movimentacaoRepository.registrarEntrada(item.produto_id, item.quantidade, 'devolucao', id);
      }
    }

    db.runSync(
      "UPDATE cobrancas SET status = 'cancelado' WHERE venda_id = ? AND status != 'pago'",
      [id]
    );
  },

  getVendasPorPeriodo(dataInicio: string, dataFim: string): { quantidade: number; total: number } {
    const db = getDatabaseSync();
    const result = db.getFirstSync<{ quantidade: number; total: number }>(
      `SELECT COUNT(*) as quantidade, COALESCE(SUM(total), 0) as total
       FROM vendas WHERE status = 'concluida' AND date(created_at) BETWEEN date(?) AND date(?)`,
      [dataInicio, dataFim]
    );
    return result ?? { quantidade: 0, total: 0 };
  },
};
