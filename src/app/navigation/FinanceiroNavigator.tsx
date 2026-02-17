import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import type { FinanceiroStackParamList } from './types';
import { FinanceiroMenuScreen } from '../../modules/financeiro/screens/FinanceiroMenuScreen';
import { CobrancaListScreen } from '../../modules/financeiro/contas-receber/screens/CobrancaListScreen';
import { CobrancaDetailScreen } from '../../modules/financeiro/contas-receber/screens/CobrancaDetailScreen';
import { RegistrarPagamentoScreen } from '../../modules/financeiro/contas-receber/screens/RegistrarPagamentoScreen';
import { DespesaListScreen } from '../../modules/financeiro/contas-pagar/screens/DespesaListScreen';
import { DespesaFormScreen } from '../../modules/financeiro/contas-pagar/screens/DespesaFormScreen';
import { FornecedorListScreen } from '../../modules/financeiro/contas-pagar/screens/FornecedorListScreen';
import { FornecedorFormScreen } from '../../modules/financeiro/contas-pagar/screens/FornecedorFormScreen';
import { FornecedorDetailScreen } from '../../modules/financeiro/contas-pagar/screens/FornecedorDetailScreen';
import {
  RelatorioMenuScreen,
  RelatorioVendasScreen,
  RelatorioProdutosScreen,
  RelatorioClientesScreen,
  RelatorioFluxoCaixaScreen,
} from '../../modules/relatorios';

const Stack = createNativeStackNavigator<FinanceiroStackParamList>();

export function FinanceiroNavigator() {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.onSurface,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen
        name="FinanceiroMenu"
        component={FinanceiroMenuScreen}
        options={{ title: 'Financeiro' }}
      />
      <Stack.Screen
        name="CobrancaList"
        component={CobrancaListScreen}
        options={{ title: 'Cobranças' }}
      />
      <Stack.Screen
        name="CobrancaDetail"
        component={CobrancaDetailScreen}
        options={{ title: 'Detalhes da Cobrança' }}
      />
      <Stack.Screen
        name="RegistrarPagamento"
        component={RegistrarPagamentoScreen}
        options={{ title: 'Registrar Pagamento' }}
      />
      <Stack.Screen
        name="DespesaList"
        component={DespesaListScreen}
        options={{ title: 'Despesas' }}
      />
      <Stack.Screen
        name="DespesaForm"
        component={DespesaFormScreen}
        options={{ title: 'Despesa' }}
      />
      <Stack.Screen
        name="FornecedorList"
        component={FornecedorListScreen}
        options={{ title: 'Fornecedores' }}
      />
      <Stack.Screen
        name="FornecedorForm"
        component={FornecedorFormScreen}
        options={{ title: 'Fornecedor' }}
      />
      <Stack.Screen
        name="FornecedorDetail"
        component={FornecedorDetailScreen}
        options={{ title: 'Detalhes do Fornecedor' }}
      />
      <Stack.Screen
        name="RelatorioMenu"
        component={RelatorioMenuScreen}
        options={{ title: 'Relatórios' }}
      />
      <Stack.Screen
        name="RelatorioVendas"
        component={RelatorioVendasScreen}
        options={{ title: 'Relatório de Vendas' }}
      />
      <Stack.Screen
        name="RelatorioProdutos"
        component={RelatorioProdutosScreen}
        options={{ title: 'Relatório de Produtos' }}
      />
      <Stack.Screen
        name="RelatorioClientes"
        component={RelatorioClientesScreen}
        options={{ title: 'Relatório de Clientes' }}
      />
      <Stack.Screen
        name="RelatorioFluxoCaixa"
        component={RelatorioFluxoCaixaScreen}
        options={{ title: 'Fluxo de Caixa' }}
      />
    </Stack.Navigator>
  );
}
