import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme, List } from 'react-native-paper';
import { spacing } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/formatters';

interface Props {
  produtos: Array<{ nome: string; quantidade: number; total: number }>;
}

export const TopProdutosList = memo(function TopProdutosList({ produtos }: Props) {
  const theme = useTheme();

  if (produtos.length === 0) return null;

  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleMedium" style={styles.title}>Top Produtos</Text>
        {produtos.map((p, i) => (
          <List.Item
            key={i}
            title={p.nome}
            description={`${p.quantidade} vendidos`}
            left={() => (
              <View style={[styles.rank, { backgroundColor: theme.colors.primaryContainer }]}>
                <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>{i + 1}</Text>
              </View>
            )}
            right={() => <Text variant="bodyMedium" style={{ color: theme.colors.primary, alignSelf: 'center' }}>{formatCurrency(p.total)}</Text>}
          />
        ))}
      </Card.Content>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { marginHorizontal: spacing.lg, marginBottom: spacing.md },
  title: { marginBottom: spacing.sm, fontWeight: 'bold' },
  rank: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', alignSelf: 'center' },
});
