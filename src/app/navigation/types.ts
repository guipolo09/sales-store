import type { NavigatorScreenParams } from '@react-navigation/native';

// Root Stack (envolve tabs + telas globais)
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  Perfil: undefined;
};

// Auth
export type AuthStackParamList = {
  SetupPin: undefined;
  Login: undefined;
};

// Estoque
export type EstoqueStackParamList = {
  ProdutoList: undefined;
  ProdutoForm: { produtoId?: number };
  ProdutoDetail: { produtoId: number };
  CategoriaList: undefined;
  CategoriaForm: { categoriaId?: number };
  MovimentacaoList: { produtoId?: number };
  EstoqueAlertas: undefined;
};

// Clientes
export type ClientesStackParamList = {
  ClienteList: undefined;
  ClienteForm: { clienteId?: number };
  ClienteDetail: { clienteId: number };
};

// Vendas
export type VendasStackParamList = {
  VendaList: undefined;
  NovaVenda: undefined;
  VendaDetail: { vendaId: number };
};

// Financeiro
export type FinanceiroStackParamList = {
  FinanceiroMenu: undefined;
  CobrancaList: undefined;
  CobrancaDetail: { cobrancaId: number };
  RegistrarPagamento: { cobrancaId: number };
  DespesaList: undefined;
  DespesaForm: { despesaId?: number };
  FornecedorList: undefined;
  FornecedorForm: { fornecedorId?: number };
  FornecedorDetail: { fornecedorId: number };
  RelatorioMenu: undefined;
  RelatorioVendas: undefined;
  RelatorioProdutos: undefined;
  RelatorioClientes: undefined;
  RelatorioFluxoCaixa: undefined;
};

// Tab
export type TabParamList = {
  DashboardTab: undefined;
  EstoqueTab: undefined;
  VendasTab: undefined;
  FinanceiroTab: undefined;
  ClientesTab: undefined;
};
