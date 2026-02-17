import React, { useState, useEffect } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { EstoqueStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { MovimentacaoItem } from '../components/MovimentacaoItem';
import { movimentacaoRepository, MovimentacaoEstoque } from '../../../database/repositories/movimentacaoRepository';
import { spacing } from '../../../shared/theme';

type Route = RouteProp<EstoqueStackParamList, 'MovimentacaoList'>;

export function MovimentacaoListScreen() {
  const route = useRoute<Route>();
  const produtoId = route.params?.produtoId;
  const [items, setItems] = useState<MovimentacaoEstoque[]>([]);

  useEffect(() => {
    if (produtoId) {
      setItems(movimentacaoRepository.findByProduto(produtoId));
    } else {
      setItems(movimentacaoRepository.findAll(100));
    }
  }, [produtoId]);

  return (
    <Screen padded={false}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, items.length === 0 && { flex: 1 }]}
        renderItem={({ item }) => <MovimentacaoItem item={item} />}
        ListEmptyComponent={<EmptyState icon="swap-horizontal" title="Nenhuma movimentacao" />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg },
});
