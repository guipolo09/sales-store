import React, { useCallback } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { Card, Text, useTheme, Divider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { Screen } from '../../../shared/components/layout/Screen';
import { Loading } from '../../../shared/components/feedback/Loading';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { useRelatorioFluxoCaixa } from '../hooks/useRelatorioFluxoCaixa';
import { RelatorioPeriodoSelector } from '../components/RelatorioPeriodoSelector';
import { TabelaResumo } from '../components/TabelaResumo';
import { formatCurrency, formatDate } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

export function RelatorioFluxoCaixaScreen() {
  const theme = useTheme();
  const { data, loading, periodo, carregar, mudarPeriodo } = useRelatorioFluxoCaixa();

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <RelatorioPeriodoSelector periodo={periodo} onMudar={mudarPeriodo} />

        {loading ? <Loading /> : !data || data.fluxoDiario.length === 0 ? (
          <EmptyState icon="swap-vertical" title="Sem movimentacoes" description="Nenhuma entrada ou saida no periodo" />
        ) : (
          <>
            {/* Cards resumo */}
            <View style={styles.row}>
              <Card style={[styles.card, { backgroundColor: '#E8F5E9' }]}>
                <Card.Content style={styles.cardContent}>
                  <Text variant="labelMedium">Entradas</Text>
                  <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: '#4CAF50' }}>
                    {formatCurrency(data.totalEntradas)}
                  </Text>
                </Card.Content>
              </Card>
              <Card style={[styles.card, { backgroundColor: '#FFEBEE' }]}>
                <Card.Content style={styles.cardContent}>
                  <Text variant="labelMedium">Saidas</Text>
                  <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: '#F44336' }}>
                    {formatCurrency(data.totalSaidas)}
                  </Text>
                </Card.Content>
              </Card>
            </View>

            <Card style={[styles.saldoCard, { backgroundColor: data.saldoPeriodo >= 0 ? '#E8F5E9' : '#FFEBEE' }]}>
              <Card.Content style={{ alignItems: 'center' }}>
                <Text variant="labelMedium">Saldo do Periodo</Text>
                <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: data.saldoPeriodo >= 0 ? '#4CAF50' : '#F44336' }}>
                  {formatCurrency(data.saldoPeriodo)}
                </Text>
              </Card.Content>
            </Card>

            <Divider style={styles.divider} />

            {/* Tabela diaria */}
            <TabelaResumo
              titulo="Fluxo Diario"
              colunas={[
                { titulo: 'Data', key: 'data' },
                { titulo: 'Entradas', key: 'entradas', numeric: true },
                { titulo: 'Saidas', key: 'saidas', numeric: true },
                { titulo: 'Saldo', key: 'saldo', numeric: true },
              ]}
              dados={data.fluxoDiario}
              renderCell={(key, valor) => {
                if (key === 'data') return formatDate(valor);
                return formatCurrency(valor);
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
  saldoCard: { marginHorizontal: spacing.lg, marginBottom: spacing.md },
  divider: { marginVertical: spacing.md },
});
