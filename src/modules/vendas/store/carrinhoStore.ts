import { create } from 'zustand';
import { Cliente } from '../../../database/repositories/clienteRepository';
import { Produto } from '../../../database/repositories/produtoRepository';
import { FormaPagamento } from '../../../database/repositories/vendaRepository';
import { CarrinhoItem } from '../types/venda.types';

interface CarrinhoState {
  cliente: Cliente | null;
  itens: CarrinhoItem[];
  descontoGlobal: number;
  formaPagamento: FormaPagamento | null;
  parcelas: number;
  observacoes: string;

  setCliente: (cliente: Cliente | null) => void;
  addItem: (produto: Produto, quantidade: number) => void;
  removeItem: (produtoId: number) => void;
  updateQuantidade: (produtoId: number, quantidade: number) => void;
  setDescontoItem: (produtoId: number, desconto: number) => void;
  setDescontoGlobal: (desconto: number) => void;
  setFormaPagamento: (forma: FormaPagamento) => void;
  setParcelas: (parcelas: number) => void;
  setObservacoes: (obs: string) => void;
  limpar: () => void;

  getSubtotal: () => number;
  getTotal: () => number;
}

function calcSubtotal(item: CarrinhoItem): number {
  return item.produto.preco_venda * item.quantidade - item.desconto;
}

export const useCarrinhoStore = create<CarrinhoState>((set, get) => ({
  cliente: null,
  itens: [],
  descontoGlobal: 0,
  formaPagamento: null,
  parcelas: 1,
  observacoes: '',

  setCliente: (cliente) => set({ cliente }),

  addItem: (produto, quantidade) => {
    const { itens } = get();
    const existing = itens.find((i) => i.produto.id === produto.id);
    if (existing) {
      set({
        itens: itens.map((i) =>
          i.produto.id === produto.id
            ? { ...i, quantidade: i.quantidade + quantidade, subtotal: calcSubtotal({ ...i, quantidade: i.quantidade + quantidade }) }
            : i
        ),
      });
    } else {
      const newItem: CarrinhoItem = { produto, quantidade, desconto: 0, subtotal: produto.preco_venda * quantidade };
      set({ itens: [...itens, newItem] });
    }
  },

  removeItem: (produtoId) => set({ itens: get().itens.filter((i) => i.produto.id !== produtoId) }),

  updateQuantidade: (produtoId, quantidade) => {
    set({
      itens: get().itens.map((i) =>
        i.produto.id === produtoId
          ? { ...i, quantidade, subtotal: calcSubtotal({ ...i, quantidade }) }
          : i
      ),
    });
  },

  setDescontoItem: (produtoId, desconto) => {
    set({
      itens: get().itens.map((i) =>
        i.produto.id === produtoId
          ? { ...i, desconto, subtotal: calcSubtotal({ ...i, desconto }) }
          : i
      ),
    });
  },

  setDescontoGlobal: (descontoGlobal) => set({ descontoGlobal }),
  setFormaPagamento: (formaPagamento) => set({ formaPagamento }),
  setParcelas: (parcelas) => set({ parcelas }),
  setObservacoes: (observacoes) => set({ observacoes }),

  limpar: () => set({
    cliente: null,
    itens: [],
    descontoGlobal: 0,
    formaPagamento: null,
    parcelas: 1,
    observacoes: '',
  }),

  getSubtotal: () => get().itens.reduce((acc, i) => acc + i.subtotal, 0),
  getTotal: () => Math.max(0, get().getSubtotal() - get().descontoGlobal),
}));
