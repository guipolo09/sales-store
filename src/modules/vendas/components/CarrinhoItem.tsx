import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, IconButton, useTheme } from 'react-native-paper';
import { CarrinhoItem as CarrinhoItemType } from '../types/venda.types';
import { formatCurrency } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

interface Props {
  item: CarrinhoItemType;
  onUpdateQtd: (produtoId: number, qtd: number) => void;
  onRemove: (produtoId: number) => void;
}

export const CarrinhoItemCard = memo(function CarrinhoItemCard({ item, onUpdateQtd, onRemove }: Props) {
  const theme = useTheme();
  const maxQtd = item.produto.quantidade_estoque;

  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        <View style={styles.info}>
          <Text variant="titleSmall" numberOfLines={1}>{item.produto.nome}</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {formatCurrency(item.produto.preco_venda)} x {item.quantidade}
          </Text>
        </View>
        <View style={styles.qtdControls}>
          <IconButton icon="minus" size={20} onPress={() => item.quantidade > 1 && onUpdateQtd(item.produto.id, item.quantidade - 1)} disabled={item.quantidade <= 1} />
          <Text variant="titleSmall">{item.quantidade}</Text>
          <IconButton icon="plus" size={20} onPress={() => item.quantidade < maxQtd && onUpdateQtd(item.produto.id, item.quantidade + 1)} disabled={item.quantidade >= maxQtd} />
        </View>
        <View style={styles.subtotalSection}>
          <Text variant="titleSmall" style={{ color: theme.colors.primary }}>{formatCurrency(item.subtotal)}</Text>
          <IconButton icon="delete" size={18} onPress={() => onRemove(item.produto.id)} iconColor={theme.colors.error} />
        </View>
      </Card.Content>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  info: { flex: 1 },
  qtdControls: { flexDirection: 'row', alignItems: 'center' },
  subtotalSection: { alignItems: 'flex-end' },
});
