import React, { useState, useEffect, useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { List, Text, Dialog, Portal, TextInput, Button, useTheme } from 'react-native-paper';
import { Screen } from '../../../shared/components/layout/Screen';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { EstoqueBadge } from '../components/EstoqueBadge';
import { produtoRepository, Produto } from '../../../database/repositories/produtoRepository';
import { movimentacaoRepository } from '../../../database/repositories/movimentacaoRepository';
import { spacing } from '../../../shared/theme';

export function EstoqueAlertasScreen() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [addQtd, setAddQtd] = useState('');

  const load = useCallback(() => {
    setProdutos(produtoRepository.findComEstoqueBaixo());
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAdd = () => {
    if (!selectedId) return;
    const qtd = parseInt(addQtd);
    if (!qtd || qtd <= 0) return;
    movimentacaoRepository.registrarEntrada(selectedId, qtd, 'compra');
    setSelectedId(null);
    setAddQtd('');
    load();
  };

  return (
    <Screen padded={false}>
      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, produtos.length === 0 && { flex: 1 }]}
        onRefresh={load}
        refreshing={false}
        renderItem={({ item }) => (
          <List.Item
            title={item.nome}
            description={`Minimo: ${item.estoque_minimo} un.`}
            right={() => <EstoqueBadge quantidade={item.quantidade_estoque} minimo={item.estoque_minimo} />}
            onPress={() => { setSelectedId(item.id); setAddQtd(''); }}
          />
        )}
        ListEmptyComponent={<EmptyState icon="check-circle-outline" title="Estoque em dia!" description="Nenhum produto com estoque baixo" />}
      />

      <Portal>
        <Dialog visible={!!selectedId} onDismiss={() => setSelectedId(null)}>
          <Dialog.Title>Adicionar estoque</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Quantidade" value={addQtd} onChangeText={setAddQtd} keyboardType="numeric" mode="outlined" />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSelectedId(null)}>Cancelar</Button>
            <Button onPress={handleAdd}>Adicionar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg },
});
