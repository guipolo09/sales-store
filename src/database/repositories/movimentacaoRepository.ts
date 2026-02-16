import { getDatabaseSync } from '../connection';
import { produtoRepository } from './produtoRepository';

export interface MovimentacaoEstoque {
  id: number;
  produto_id: number;
  tipo: 'entrada' | 'saida' | 'ajuste';
  quantidade: number;
  motivo: string | null;
  referencia_id: number | null;
  observacao: string | null;
  created_at: string;
}

export interface CreateMovimentacaoDTO {
  produto_id: number;
  tipo: 'entrada' | 'saida' | 'ajuste';
  quantidade: number;
  motivo?: string;
  referencia_id?: number;
  observacao?: string;
}

export const movimentacaoRepository = {
  findByProduto(produtoId: number): MovimentacaoEstoque[] {
    const db = getDatabaseSync();
    return db.getAllSync<MovimentacaoEstoque>(
      'SELECT * FROM movimentacoes_estoque WHERE produto_id = ? ORDER BY created_at DESC',
      [produtoId]
    );
  },

  findAll(limit: number = 50): MovimentacaoEstoque[] {
    const db = getDatabaseSync();
    return db.getAllSync<MovimentacaoEstoque>(
      'SELECT * FROM movimentacoes_estoque ORDER BY created_at DESC LIMIT ?',
      [limit]
    );
  },

  create(data: CreateMovimentacaoDTO): number {
    const db = getDatabaseSync();
    const result = db.runSync(
      `INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, motivo, referencia_id, observacao)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.produto_id,
        data.tipo,
        data.quantidade,
        data.motivo ?? null,
        data.referencia_id ?? null,
        data.observacao ?? null,
      ]
    );
    return result.lastInsertRowId;
  },

  registrarEntrada(produtoId: number, quantidade: number, motivo: string, referenciaId?: number): void {
    const db = getDatabaseSync();
    const produto = produtoRepository.findById(produtoId);
    if (!produto) throw new Error('Produto nao encontrado');

    this.create({
      produto_id: produtoId,
      tipo: 'entrada',
      quantidade,
      motivo,
      referencia_id: referenciaId,
    });

    produtoRepository.updateEstoque(produtoId, produto.quantidade_estoque + quantidade);
  },

  registrarSaida(produtoId: number, quantidade: number, motivo: string, referenciaId?: number): void {
    const db = getDatabaseSync();
    const produto = produtoRepository.findById(produtoId);
    if (!produto) throw new Error('Produto nao encontrado');
    if (produto.quantidade_estoque < quantidade) {
      throw new Error('Estoque insuficiente');
    }

    this.create({
      produto_id: produtoId,
      tipo: 'saida',
      quantidade,
      motivo,
      referencia_id: referenciaId,
    });

    produtoRepository.updateEstoque(produtoId, produto.quantidade_estoque - quantidade);
  },

  registrarAjuste(produtoId: number, novaQuantidade: number, observacao?: string): void {
    const db = getDatabaseSync();
    const produto = produtoRepository.findById(produtoId);
    if (!produto) throw new Error('Produto nao encontrado');

    const diferenca = novaQuantidade - produto.quantidade_estoque;
    if (diferenca === 0) return;

    this.create({
      produto_id: produtoId,
      tipo: 'ajuste',
      quantidade: Math.abs(diferenca),
      motivo: diferenca > 0 ? 'ajuste_positivo' : 'ajuste_negativo',
      observacao,
    });

    produtoRepository.updateEstoque(produtoId, novaQuantidade);
  },
};
