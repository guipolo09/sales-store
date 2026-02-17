import React, { useCallback } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { Card, Text, useTheme, Divider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { Screen } from '../../../shared/components/layout/Screen';
import { Loading } from '../../../shared/components/feedback/Loading';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { useRelatorioVendas } from '../hooks/useRelatorioVendas';
import { RelatorioPeriodoSelector } from '../components/RelatorioPeriodoSelector';
import { TabelaResumo } from '../components/TabelaResumo';
import { formatCurrency, formatDate } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

export function RelatorioVendasScreen() {
  const theme = useTheme();
  const { data, loading, periodo, carregar, mudarPeriodo } = useRelatorioVendas();

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <RelatorioPeriodoSelector periodo={periodo} onMudar={mudarPeriodo} />

        {loading ? <Loading /> : !data || data.quantidadeVendas === 0 ? (
          <EmptyState icon="chart-line" title="Sem vendas" description="Nenhuma venda encontrada no periodo" />
        ) : (
          <>
            {/* Resumo cards */}
            <View style={styles.row}>
              <Card style={[styles.card, { backgroundColor: theme.colors.primaryContainer }]}>
                <Card.Content style={styles.cardContent}>
                  <Text variant="labelMedium">Total Vendas</Text>
                  <Text variant="headlineSmall" style={{ fontWeight: 'bold' }}>{formatCurrency(data.totalVendas)}</Text>
                  <Text variant="bodySmall">{data.quantidadeVendas} vendas</Text>
                </Card.Content>
              </Card>
              <Card style={[styles.card, { backgroundColor: '#E8F5E9' }]}>
                <Card.Content style={styles.cardContent}>
                  <Text variant="labelMedium">Lucro Bruto</Text>
                  <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: '#4CAF50' }}>{formatCurrency(data.totalLucro)}</Text>
                  <Text variant="bodySmall">Margem: {data.totalVendas > 0 ? ((data.totalLucro / data.totalVendas) * 100).toFixed(1) : 0}%</Text>
                </Card.Content>
              </Card>
            </View>

            <Card style={styles.ticketCard}>
              <Card.Content style={{ alignItems: 'center' }}>
                <Text variant="labelMedium">Ticket Medio</Text>
                <Text variant="titleLarge" style={{ fontWeight: 'bold', color: theme.colors.primary }}>{formatCurrency(data.ticketMedio)}</Text>
              </Card.Content>
            </Card>

            <Divider style={styles.divider} />

            {/* Tabela diaria */}
            <TabelaResumo
              titulo="Vendas por Dia"
              colunas={[
                { titulo: 'Data', key: 'data' },
                { titulo: 'Qtd', key: 'quantidade', numeric: true },
                { titulo: 'Total', key: 'total', numeric: true },
                { titulo: 'Lucro', key: 'lucro', numeric: true },
              ]}
              dados={data.vendasDiarias}
              renderCell={(key, valor) => {
                if (key === 'data') return formatDate(valor);
                if (key === 'total' || key === 'lucro') return formatCurrency(valor);
                return String(valor);
              }}
            />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
  row: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.md, marginBottom: spacing.md },
  card: { flex: 1 },
  cardContent: { alignItems: 'center' },
  ticketCard: { marginHorizontal: spacing.lg, marginBottom: spacing.md },
  divider: { marginVertical: spacing.md },
});
