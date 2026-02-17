import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Chip, useTheme } from 'react-native-paper';
import { Venda } from '../../../database/repositories/vendaRepository';
import { formatCurrency, formatDateTime } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

const formaLabels: Record<string, string> = {
  dinheiro: 'Dinheiro',
  pix: 'PIX',
  cartao_credito: 'Cartao Credito',
  cartao_debito: 'Cartao Debito',
  fiado: 'Fiado',
};

interface Props {
  venda: Venda;
  onPress: (id: number) => void;
}

export const VendaCard = memo(function VendaCard({ venda, onPress }: Props) {
  const theme = useTheme();
  const isCancelada = venda.status === 'cancelada';

  return (
    <Card style={[styles.card, isCancelada && { opacity: 0.6 }]} onPress={() => onPress(venda.id)}>
      <Card.Content style={styles.content}>
        <View style={styles.info}>
          <Text variant="titleSmall">{formatCurrency(venda.total)}</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {formatDateTime(venda.created_at)}
          </Text>
        </View>
        <View style={styles.tags}>
          <Chip compact textStyle={{ fontSize: 11 }}>{formaLabels[venda.forma_pagamento] ?? venda.forma_pagamento}</Chip>
          {isCancelada && <Chip compact textStyle={{ fontSize: 11, color: '#B71C1C' }} style={{ backgroundColor: '#FFCDD2' }}>Cancelada</Chip>}
        </View>
      </Card.Content>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  info: {},
  tags: { flexDirection: 'row', gap: 4 },
});
