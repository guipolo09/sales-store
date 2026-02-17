export type { Venda, VendaCompleta, ItemVenda, FormaPagamento, StatusVenda, CreateVendaDTO, CreateItemVendaDTO } from '../../../database/repositories/vendaRepository';
import { Produto } from '../../../database/repositories/produtoRepository';

export interface CarrinhoItem {
  produto: Produto;
  quantidade: number;
  desconto: number;
  subtotal: number;
}
