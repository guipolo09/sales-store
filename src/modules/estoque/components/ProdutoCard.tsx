import React, { memo } from 'react';
import { StyleSheet, View, Pressable, Image } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { Produto } from '../../../database/repositories/produtoRepository';
import { EstoqueBadge } from './EstoqueBadge';
import { formatCurrency } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

interface ProdutoCardProps {
  produto: Produto;
  onPress: (id: number) => void;
}

export const ProdutoCard = memo(function ProdutoCard({ produto, onPress }: ProdutoCardProps) {
  const theme = useTheme();

  return (
    <Card style={styles.card} onPress={() => onPress(produto.id)}>
      <Card.Content style={styles.content}>
        {produto.foto_uri ? (
          <Image source={{ uri: produto.foto_uri }} style={styles.foto} />
        ) : (
          <View style={[styles.fotoPlaceholder, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 24 }}>
              {produto.nome.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View style={styles.info}>
          <Text variant="titleSmall" numberOfLines={1}>{produto.nome}</Text>
          {produto.marca && (
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }} numberOfLines={1}>
              {produto.marca}
            </Text>
          )}
          <Text variant="titleSmall" style={{ color: theme.colors.primary, marginTop: 4 }}>
            {formatCurrency(produto.preco_venda)}
          </Text>
        </View>
        <EstoqueBadge quantidade={produto.quantidade_estoque} minimo={produto.estoque_minimo} />
      </Card.Content>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  foto: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  fotoPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
});
