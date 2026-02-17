import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { List, Divider, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FinanceiroStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<FinanceiroStackParamList, 'FinanceiroMenu'>;

export function FinanceiroMenuScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <List.Section>
          <List.Subheader>Contas a Receber</List.Subheader>
          <List.Item title="Cobrancas" description="Parcelas de vendas fiado" left={(p) => <List.Icon {...p} icon="cash-plus" />} onPress={() => navigation.navigate('CobrancaList')} />
        </List.Section>

        <Divider />

        <List.Section>
          <List.Subheader>Contas a Pagar</List.Subheader>
          <List.Item title="Despesas" description="Contas e despesas da loja" left={(p) => <List.Icon {...p} icon="cash-minus" />} onPress={() => navigation.navigate('DespesaList')} />
          <List.Item title="Fornecedores" description="Gerenciar fornecedores" left={(p) => <List.Icon {...p} icon="truck" />} onPress={() => navigation.navigate('FornecedorList')} />
        </List.Section>

        <Divider />

        <List.Section>
          <List.Subheader>Relatorios</List.Subheader>
          <List.Item title="Relatorios" description="Vendas, lucro, fluxo de caixa" left={(p) => <List.Icon {...p} icon="chart-bar" />} onPress={() => navigation.navigate('RelatorioMenu')} />
        </List.Section>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
});
