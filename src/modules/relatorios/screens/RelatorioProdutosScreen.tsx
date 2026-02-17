import React, { useCallback } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { Card, Text, useTheme, List, Divider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { Screen } from '../../../shared/components/layout/Screen';
import { Loading } from '../../../shared/components/feedback/Loading';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { useRelatorioProdutos } from '../hooks/useRelatorioProdutos';
import { RelatorioPeriodoSelector } from '../components/RelatorioPeriodoSelector';
import { formatCurrency } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

export function RelatorioProdutosScreen() {
  const theme = useTheme();
  const { data, loading, periodo, carregar, mudarPeriodo } = useRelatorioProdutos();

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <RelatorioPeriodoSelector periodo={periodo} onMudar={mudarPeriodo} />

        {loading ? <Loading /> : data.length === 0 ? (
          <EmptyState icon="podium" title="Sem dados" description="Nenhum produto vendido no periodo" />
        ) : (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.title}>Top 10 Produtos</Text>
              {data.map((p, i) => (
                <React.Fragment key={p.id}>
                  <List.Item
                    title={p.nome}
                    description={`${p.quantidade} vendidos | Lucro: ${formatCurrency(p.lucro)}`}
                    left={() => (
                      <View style={[styles.rank, { backgroundColor: i < 3 ? MEDAL_COLORS[i] + '30' : theme.colors.surfaceVariant }]}>
                        <Text variant="labelLarge" style={{ color: i < 3 ? MEDAL_COLORS[i] : theme.colors.onSurfaceVariant, fontWeight: 'bold' }}>
                          {i + 1}
                        </Text>
                      </View>
                    )}
                    right={() => (
                      <Text variant="bodyMedium" style={{ color: theme.colors.primary, alignSelf: 'center', fontWeight: 'bold' }}>
                        {formatCurrency(p.total)}
                      </Text>
                    )}
                  />
                  {i < data.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </Card.Content>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
  card: { marginHorizontal: spacing.lg },
  title: { marginBottom: spacing.sm, fontWeight: 'bold' },
  rank: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', alignSelf: 'center' },
});
