import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, FlatList, View, Image } from 'react-native';
import { Card, Text, Button, useTheme, Dialog, Portal, TextInput, Snackbar, Divider } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EstoqueStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { ConfirmDialog } from '../../../shared/components/feedback/ConfirmDialog';
import { EstoqueBadge } from '../components/EstoqueBadge';
import { MovimentacaoItem } from '../components/MovimentacaoItem';
import { produtoRepository, Produto } from '../../../database/repositories/produtoRepository';
import { movimentacaoRepository, MovimentacaoEstoque } from '../../../database/repositories/movimentacaoRepository';
import { useProdutos } from '../hooks/useProdutos';
import { formatCurrency, formatDate } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<EstoqueStackParamList, 'ProdutoDetail'>;
type Route = RouteProp<EstoqueStackParamList, 'ProdutoDetail'>;

export function ProdutoDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const theme = useTheme();
  const { desativarProduto } = useProdutos();
  const { produtoId } = route.params;

  const [produto, setProduto] = useState<Produto | null>(null);
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoEstoque[]>([]);
  const [showDesativar, setShowDesativar] = useState(false);
  const [showAddStock, setShowAddStock] = useState(false);
  const [addQtd, setAddQtd] = useState('');
  const [snackMsg, setSnackMsg] = useState('');

  const loadData = useCallback(() => {
    const p = produtoRepository.findById(produtoId);
    setProduto(p);
    setMovimentacoes(movimentacaoRepository.findByProduto(produtoId));
  }, [produtoId]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleDesativar = () => {
    desativarProduto(produtoId);
    navigation.goBack();
  };

  const handleAddStock = () => {
    const qtd = parseInt(addQtd);
    if (!qtd || qtd <= 0) return;
    movimentacaoRepository.registrarEntrada(produtoId, qtd, 'compra');
    setAddQtd('');
    setShowAddStock(false);
    loadData();
    setSnackMsg('Estoque atualizado!');
  };

  if (!produto) return null;

  return (
    <Screen>
      <FlatList
        data={movimentacoes}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View style={styles.header}>
            <Card style={styles.card}>
              <Card.Content>
                {produto.foto_uri && (
                  <Image source={{ uri: produto.foto_uri }} style={styles.foto} />
                )}
                <Text variant="headlineSmall">{produto.nome}</Text>
                {produto.marca && <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>{produto.marca}</Text>}
                {produto.descricao && <Text variant="bodyMedium" style={{ marginTop: spacing.sm }}>{produto.descricao}</Text>}

                <View style={styles.precos}>
                  <View>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Custo</Text>
                    <Text variant="titleMedium">{formatCurrency(produto.preco_custo)}</Text>
                  </View>
                  <View>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Venda</Text>
                    <Text variant="titleMedium" style={{ color: theme.colors.primary }}>{formatCurrency(produto.preco_venda)}</Text>
                  </View>
                  <EstoqueBadge quantidade={produto.quantidade_estoque} minimo={produto.estoque_minimo} />
                </View>
              </Card.Content>
            </Card>

            <View style={styles.actions}>
              <Button mode="contained" icon="pencil" onPress={() => navigation.navigate('ProdutoForm', { produtoId })} style={styles.actionBtn}>
                Editar
              </Button>
              <Button mode="contained-tonal" icon="plus" onPress={() => setShowAddStock(true)} style={styles.actionBtn}>
                Estoque
              </Button>
              <Button mode="outlined" icon="close" onPress={() => setShowDesativar(true)} textColor={theme.colors.error} style={styles.actionBtn}>
                Desativar
              </Button>
            </View>

            <Divider style={{ marginVertical: spacing.lg }} />
            <Text variant="titleMedium" style={{ marginBottom: spacing.sm }}>Movimentacoes</Text>
          </View>
        }
        renderItem={({ item }) => <MovimentacaoItem item={item} />}
        contentContainerStyle={styles.list}
      />

      <ConfirmDialog
        visible={showDesativar}
        title="Desativar produto"
        message="O produto sera desativado e nao aparecera mais nas vendas. Deseja continuar?"
        destructive
        onConfirm={handleDesativar}
        onCancel={() => setShowDesativar(false)}
      />

      <Portal>
        <Dialog visible={showAddStock} onDismiss={() => setShowAddStock(false)}>
          <Dialog.Title>Adicionar estoque</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Quantidade" value={addQtd} onChangeText={setAddQtd} keyboardType="numeric" mode="outlined" />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddStock(false)}>Cancelar</Button>
            <Button onPress={handleAddStock}>Adicionar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={2000}>
        {snackMsg}
      </Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {},
  card: { marginBottom: spacing.lg },
  foto: { width: '100%', height: 200, borderRadius: 12, marginBottom: spacing.md },
  precos: { flexDirection: 'row', gap: spacing.xl, alignItems: 'center', marginTop: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionBtn: { flex: 1, minHeight: 48, justifyContent: 'center' },
  list: { paddingBottom: spacing.xxxl },
});
