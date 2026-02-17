import React, { useCallback, useEffect } from 'react';
import { StyleSheet, ScrollView, View, RefreshControl } from 'react-native';
import { Text, useTheme, Card, Divider } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Screen } from '../../../shared/components/layout/Screen';
import { Loading } from '../../../shared/components/feedback/Loading';
import { useDashboardData } from '../hooks/useDashboardData';
import { PeriodoSelector } from '../components/PeriodoSelector';
import { ResumoCard } from '../components/ResumoCard';
import { TopProdutosList } from '../components/TopProdutosList';
import { AtalhoRapido } from '../components/AtalhoRapido';
import { formatCurrency } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';
import { useDeviceType } from '../../../shared/hooks/useDeviceType';

export function DashboardScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const deviceType = useDeviceType();
  const { data, loading, periodo, carregar, mudarPeriodo } = useDashboardData();
  const isTablet = deviceType === 'tablet';

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={carregar} />}
      >
        <PeriodoSelector periodo={periodo} onSelect={mudarPeriodo} />

        {!data && loading ? (
          <Loading />
        ) : data ? (
          <>
            {/* Vendas do dia */}
            <Card style={styles.highlightCard}>
              <Card.Content style={styles.highlightContent}>
                <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>Vendas Hoje</Text>
                <Text variant="headlineLarge" style={{ color: theme.colors.onPrimaryContainer, fontWeight: 'bold' }}>
                  {formatCurrency(data.vendasHoje.total)}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onPrimaryContainer }}>
                  {data.vendasHoje.quantidade} venda(s)
                </Text>
              </Card.Content>
            </Card>

            {/* Resumo do periodo */}
            <View style={[styles.row, isTablet && styles.rowTablet]}>
              <ResumoCard
                title="Vendas no periodo"
                icon="cart"
                value={formatCurrency(data.vendasPeriodo.total)}
                subtitle={`${data.vendasPeriodo.quantidade} vendas`}
                color={theme.colors.primary}
              />
              <ResumoCard
                title="Lucro bruto"
                icon="trending-up"
                value={formatCurrency(data.vendasPeriodo.lucro)}
                color="#4CAF50"
              />
            </View>

            {/* Alertas */}
            <View style={[styles.row, isTablet && styles.rowTablet]}>
              {data.estoqueBaixo > 0 && (
                <ResumoCard
                  title="Estoque baixo"
                  icon="alert"
                  value={String(data.estoqueBaixo)}
                  subtitle="produtos"
                  color="#FF9800"
                  onPress={() => navigation.navigate('EstoqueTab', { screen: 'EstoqueAlertas' })}
                />
              )}
              {data.cobrancasPendentes.vencidas > 0 && (
                <ResumoCard
                  title="Cobrancas vencidas"
                  icon="clock-alert"
                  value={formatCurrency(data.cobrancasPendentes.valorVencido)}
                  subtitle={`${data.cobrancasPendentes.vencidas} cobranca(s)`}
                  color="#F44336"
                  onPress={() => navigation.navigate('FinanceiroTab', { screen: 'CobrancaList' })}
                />
              )}
              {data.despesasPendentes.pendentes > 0 && (
                <ResumoCard
                  title="Despesas pendentes"
                  icon="cash-minus"
                  value={formatCurrency(data.despesasPendentes.valorPendente)}
                  subtitle={`${data.despesasPendentes.pendentes} despesas(s)`}
                  color="#FF5722"
                  onPress={() => navigation.navigate('FinanceiroTab', { screen: 'DespesaList' })}
                />
              )}
            </View>

            {/* Info geral */}
            <View style={[styles.row, isTablet && styles.rowTablet]}>
              <ResumoCard
                title="Clientes ativos"
                icon="account-group"
                value={String(data.clientesAtivos)}
                color={theme.colors.tertiary}
                onPress={() => navigation.navigate('ClientesTab')}
              />
              <ResumoCard
                title="A receber"
                icon="cash-plus"
                value={formatCurrency(data.cobrancasPendentes.valorTotal)}
                subtitle={`${data.cobrancasPendentes.quantidade} pendente(s)`}
                color="#4CAF50"
              />
            </View>

            <Divider style={styles.divider} />

            {/* Top produtos */}
            <TopProdutosList produtos={data.topProdutos} />

            <Divider style={styles.divider} />

            {/* Atalhos rapidos */}
            <Text variant="titleMedium" style={styles.sectionTitle}>Acesso rapido</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.atalhosContainer}>
              <AtalhoRapido icon="cart-plus" label="Nova Venda" onPress={() => navigation.navigate('VendasTab', { screen: 'NovaVenda' })} />
              <AtalhoRapido icon="package-variant-plus" label="Novo Produto" onPress={() => navigation.navigate('EstoqueTab', { screen: 'ProdutoForm' })} />
              <AtalhoRapido icon="account-plus" label="Novo Cliente" onPress={() => navigation.navigate('ClientesTab', { screen: 'ClienteForm' })} />
              <AtalhoRapido icon="cash-register" label="Cobranças" onPress={() => navigation.navigate('FinanceiroTab', { screen: 'CobrancaList' })} />
              <AtalhoRapido icon="chart-bar" label="Relatorios" onPress={() => navigation.navigate('FinanceiroTab', { screen: 'RelatorioMenu' })} />
            </ScrollView>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
  highlightCard: { marginHorizontal: spacing.lg, marginBottom: spacing.md, backgroundColor: '#E8F5E9' },
  highlightContent: { alignItems: 'center', paddingVertical: spacing.lg },
  row: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.md, marginBottom: spacing.md, flexWrap: 'wrap' },
  rowTablet: { flexWrap: 'nowrap' },
  divider: { marginVertical: spacing.md },
  sectionTitle: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, fontWeight: 'bold' },
  atalhosContainer: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: spacing.lg },
});
