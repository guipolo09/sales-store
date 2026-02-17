import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { List, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FinanceiroStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<FinanceiroStackParamList, 'RelatorioMenu'>;

export function RelatorioMenuScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <List.Section>
          <List.Item
            title="Vendas e Lucro"
            description="Vendas diarias, total e lucro bruto"
            left={(p) => <List.Icon {...p} icon="chart-line" />}
            onPress={() => navigation.navigate('RelatorioVendas')}
          />
          <Divider />
          <List.Item
            title="Produtos Mais Vendidos"
            description="Ranking dos top 10 produtos"
            left={(p) => <List.Icon {...p} icon="podium" />}
            onPress={() => navigation.navigate('RelatorioProdutos')}
          />
          <Divider />
          <List.Item
            title="Ranking de Clientes"
            description="Clientes que mais compraram"
            left={(p) => <List.Icon {...p} icon="account-star" />}
            onPress={() => navigation.navigate('RelatorioClientes')}
          />
          <Divider />
          <List.Item
            title="Fluxo de Caixa"
            description="Entradas x saidas por periodo"
            left={(p) => <List.Icon {...p} icon="swap-vertical" />}
            onPress={() => navigation.navigate('RelatorioFluxoCaixa')}
          />
        </List.Section>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
});
