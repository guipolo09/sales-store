import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { ClienteResumo } from '../../../database/repositories/clienteRepository';
import { formatCurrency, formatDate } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

interface Props {
  resumo: ClienteResumo;
}

export function ClienteResumoCompras({ resumo }: Props) {
  const theme = useTheme();

  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleSmall" style={{ marginBottom: spacing.md }}>Resumo de compras</Text>
        <View style={styles.grid}>
          <View style={styles.item}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Total gasto</Text>
            <Text variant="titleMedium" style={{ color: theme.colors.primary }}>{formatCurrency(resumo.total_gasto)}</Text>
          </View>
          <View style={styles.item}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Compras</Text>
            <Text variant="titleMedium">{resumo.total_compras}</Text>
          </View>
          <View style={styles.item}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Ticket medio</Text>
            <Text variant="titleMedium">{formatCurrency(resumo.ticket_medio)}</Text>
          </View>
          <View style={styles.item}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Ultima compra</Text>
            <Text variant="titleMedium">{resumo.ultima_compra ? formatDate(resumo.ultima_compra) : '-'}</Text>
          </View>
        </View>
        {resumo.saldo_devedor > 0 && (
          <View style={[styles.devedor, { backgroundColor: '#FFCDD2' }]}>
            <Text variant="bodySmall" style={{ color: '#B71C1C' }}>Saldo devedor</Text>
            <Text variant="titleMedium" style={{ color: '#B71C1C' }}>{formatCurrency(resumo.saldo_devedor)}</Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  item: { minWidth: '40%' },
  devedor: { marginTop: spacing.md, padding: spacing.md, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
