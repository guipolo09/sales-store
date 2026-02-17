import { useCallback } from 'react';
import { useCarrinhoStore } from '../store/carrinhoStore';
import { vendaRepository, CreateItemVendaDTO } from '../../../database/repositories/vendaRepository';
import { cobrancaRepository } from '../../../database/repositories/cobrancaRepository';

export function useNovaVenda() {
  const store = useCarrinhoStore();

  const finalizarVenda = useCallback(() => {
    const { cliente, itens, descontoGlobal, formaPagamento, parcelas, observacoes, getSubtotal, getTotal } = store;

    if (itens.length === 0) throw new Error('Carrinho vazio');
    if (!formaPagamento) throw new Error('Selecione a forma de pagamento');

    const subtotal = getSubtotal();
    const total = getTotal();

    if (total <= 0) throw new Error('Valor total invalido');

    for (const item of itens) {
      if (item.quantidade > item.produto.quantidade_estoque) {
        throw new Error(`Estoque insuficiente para ${item.produto.nome}`);
      }
    }

    const itensDTO: CreateItemVendaDTO[] = itens.map((item) => ({
      produto_id: item.produto.id,
      produto_nome: item.produto.nome,
      quantidade: item.quantidade,
      preco_unitario: item.produto.preco_venda,
      desconto_item: item.desconto,
      subtotal: item.subtotal,
    }));

    const vendaId = vendaRepository.create(
      {
        cliente_id: cliente?.id,
        subtotal,
        desconto: descontoGlobal,
        total,
        forma_pagamento: formaPagamento,
        parcelas: formaPagamento === 'fiado' ? parcelas : 1,
        observacoes: observacoes || undefined,
      },
      itensDTO
    );

    if (formaPagamento === 'fiado' && cliente) {
      cobrancaRepository.criarParcelasVenda(vendaId, cliente.id, total, parcelas);
    }

    store.limpar();
    return vendaId;
  }, [store]);

  return { finalizarVenda };
}
