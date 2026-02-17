import React, { useState } from 'react';
import { StyleSheet, FlatList, View, ScrollView } from 'react-native';
import { Button, Text, Card, Searchbar, RadioButton, TextInput, Snackbar, Dialog, Portal, List, Divider, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { VendasStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { CarrinhoItemCard } from '../components/CarrinhoItem';
import { useCarrinhoStore } from '../store/carrinhoStore';
import { useNovaVenda } from '../hooks/useNovaVenda';
import { produtoRepository, Produto } from '../../../database/repositories/produtoRepository';
import { clienteRepository, Cliente } from '../../../database/repositories/clienteRepository';
import { FormaPagamento } from '../../../database/repositories/vendaRepository';
import { formatCurrency } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<VendasStackParamList, 'NovaVenda'>;

export function NovaVendaScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const store = useCarrinhoStore();
  const { finalizarVenda } = useNovaVenda();

  const [step, setStep] = useState<'carrinho' | 'pagamento' | 'confirmar'>('carrinho');
  const [showProdutos, setShowProdutos] = useState(false);
  const [showClientes, setShowClientes] = useState(false);
  const [searchProduto, setSearchProduto] = useState('');
  const [searchCliente, setSearchCliente] = useState('');
  const [descontoText, setDescontoText] = useState('');
  const [snackMsg, setSnackMsg] = useState('');
  const [error, setError] = useState('');

  const produtosDisponiveis = searchProduto
    ? produtoRepository.findAll(searchProduto).filter((p) => p.quantidade_estoque > 0)
    : [];
  const clientesDisponiveis = searchCliente ? clienteRepository.findAll(searchCliente) : [];

  const subtotal = store.getSubtotal();
  const total = store.getTotal();

  const handleAddProduto = (produto: Produto) => {
    store.addItem(produto, 1);
    setShowProdutos(false);
    setSearchProduto('');
  };

  const handleSelectCliente = (cliente: Cliente) => {
    store.setCliente(cliente);
    setShowClientes(false);
    setSearchCliente('');
  };

  const handleApplyDesconto = () => {
    const val = parseFloat(descontoText) || 0;
    store.setDescontoGlobal(val);
  };

  const handleFinalizar = () => {
    try {
      const vendaId = finalizarVenda();
      navigation.replace('VendaDetail', { vendaId });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao finalizar venda');
    }
  };

  const formas: { value: FormaPagamento; label: string }[] = [
    { value: 'dinheiro', label: 'Dinheiro' },
    { value: 'pix', label: 'PIX' },
    { value: 'cartao_credito', label: 'Cartao Credito' },
    { value: 'cartao_debito', label: 'Cartao Debito' },
    { value: 'fiado', label: 'Fiado' },
  ];

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Cliente */}
        <Card style={styles.section}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text variant="titleSmall">Cliente</Text>
              <Button mode="text" compact onPress={() => setShowClientes(true)}>
                {store.cliente ? 'Trocar' : 'Selecionar'}
              </Button>
            </View>
            {store.cliente ? (
              <Text variant="bodyMedium">{store.cliente.nome}</Text>
            ) : (
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Venda sem cliente (balcao)</Text>
            )}
          </Card.Content>
        </Card>

        {/* Carrinho */}
        {step === 'carrinho' && (
          <>
            <View style={styles.sectionHeader}>
              <Text variant="titleSmall">Produtos</Text>
              <Button mode="contained-tonal" compact icon="plus" onPress={() => setShowProdutos(true)}>
                Adicionar
              </Button>
            </View>

            {store.itens.length === 0 ? (
              <EmptyState icon="cart-outline" title="Carrinho vazio" description="Adicione produtos para continuar" />
            ) : (
              <>
                {store.itens.map((item) => (
                  <CarrinhoItemCard
                    key={item.produto.id}
                    item={item}
                    onUpdateQtd={store.updateQuantidade}
                    onRemove={store.removeItem}
                  />
                ))}

                <Card style={styles.section}>
                  <Card.Content>
                    <View style={styles.totalRow}>
                      <Text variant="bodyMedium">Subtotal</Text>
                      <Text variant="titleSmall">{formatCurrency(subtotal)}</Text>
                    </View>
                    <View style={styles.descontoRow}>
                      <TextInput
                        label="Desconto (R$)"
                        value={descontoText}
                        onChangeText={setDescontoText}
                        onBlur={handleApplyDesconto}
                        keyboardType="numeric"
                        mode="outlined"
                        dense
                        style={{ flex: 1 }}
                      />
                    </View>
                    <Divider style={{ marginVertical: spacing.sm }} />
                    <View style={styles.totalRow}>
                      <Text variant="titleMedium">Total</Text>
                      <Text variant="titleMedium" style={{ color: theme.colors.primary }}>{formatCurrency(total)}</Text>
                    </View>
                  </Card.Content>
                </Card>

                <Button mode="contained" onPress={() => setStep('pagamento')} style={styles.button}>
                  Ir para pagamento
                </Button>
              </>
            )}
          </>
        )}

        {/* Pagamento */}
        {step === 'pagamento' && (
          <>
            <Text variant="titleSmall" style={{ marginBottom: spacing.sm }}>Forma de pagamento</Text>
            <RadioButton.Group
              value={store.formaPagamento ?? ''}
              onValueChange={(v) => store.setFormaPagamento(v as FormaPagamento)}
            >
              {formas.map((f) => (
                <RadioButton.Item key={f.value} label={f.label} value={f.value} />
              ))}
            </RadioButton.Group>

            {store.formaPagamento === 'fiado' && (
              <View style={{ marginTop: spacing.md }}>
                {!store.cliente && (
                  <Text variant="bodySmall" style={{ color: theme.colors.error, marginBottom: spacing.sm }}>
                    Selecione um cliente para venda fiado
                  </Text>
                )}
                <TextInput
                  label="Numero de parcelas"
                  value={String(store.parcelas)}
                  onChangeText={(v) => store.setParcelas(Math.min(12, Math.max(1, parseInt(v) || 1)))}
                  keyboardType="numeric"
                  mode="outlined"
                />
                <Text variant="bodySmall" style={{ marginTop: spacing.sm, color: theme.colors.onSurfaceVariant }}>
                  {store.parcelas}x de {formatCurrency(total / store.parcelas)} (vencimento a cada 30 dias)
                </Text>
              </View>
            )}

            <TextInput
              label="Observacoes"
              value={store.observacoes}
              onChangeText={store.setObservacoes}
              mode="outlined"
              multiline
              style={{ marginTop: spacing.md }}
            />

            <View style={styles.navButtons}>
              <Button mode="outlined" onPress={() => setStep('carrinho')} style={styles.navBtn}>Voltar</Button>
              <Button
                mode="contained"
                onPress={() => setStep('confirmar')}
                style={styles.navBtn}
                disabled={!store.formaPagamento || (store.formaPagamento === 'fiado' && !store.cliente)}
              >
                Revisar
              </Button>
            </View>
          </>
        )}

        {/* Confirmar */}
        {step === 'confirmar' && (
          <>
            <Card style={styles.section}>
              <Card.Content>
                <Text variant="titleSmall" style={{ marginBottom: spacing.sm }}>Resumo da venda</Text>
                {store.cliente && <Text variant="bodyMedium">Cliente: {store.cliente.nome}</Text>}
                <Text variant="bodyMedium">Itens: {store.itens.length}</Text>
                <Text variant="bodyMedium">Subtotal: {formatCurrency(subtotal)}</Text>
                {store.descontoGlobal > 0 && <Text variant="bodyMedium">Desconto: -{formatCurrency(store.descontoGlobal)}</Text>}
                <Text variant="titleMedium" style={{ color: theme.colors.primary, marginTop: spacing.sm }}>
                  Total: {formatCurrency(total)}
                </Text>
                <Divider style={{ marginVertical: spacing.sm }} />
                <Text variant="bodyMedium">
                  Pagamento: {formas.find((f) => f.value === store.formaPagamento)?.label}
                  {store.formaPagamento === 'fiado' ? ` (${store.parcelas}x)` : ''}
                </Text>
              </Card.Content>
            </Card>

            {error && <Text variant="bodySmall" style={{ color: theme.colors.error }}>{error}</Text>}

            <View style={styles.navButtons}>
              <Button mode="outlined" onPress={() => setStep('pagamento')} style={styles.navBtn}>Voltar</Button>
              <Button mode="contained" onPress={handleFinalizar} style={styles.navBtn}>Confirmar venda</Button>
            </View>
          </>
        )}
      </ScrollView>

      {/* Modal Produtos */}
      <Portal>
        <Dialog visible={showProdutos} onDismiss={() => setShowProdutos(false)} style={styles.dialog}>
          <Dialog.Title>Adicionar produto</Dialog.Title>
          <Dialog.Content>
            <Searchbar placeholder="Buscar produto..." value={searchProduto} onChangeText={setSearchProduto} style={{ marginBottom: spacing.sm }} />
            <FlatList
              data={produtosDisponiveis}
              keyExtractor={(item) => String(item.id)}
              style={{ maxHeight: 300 }}
              renderItem={({ item }) => (
                <List.Item
                  title={item.nome}
                  description={`${formatCurrency(item.preco_venda)} - ${item.quantidade_estoque} un.`}
                  onPress={() => handleAddProduto(item)}
                />
              )}
              ListEmptyComponent={searchProduto ? <Text style={{ textAlign: 'center', padding: spacing.lg }}>Digite para buscar...</Text> : null}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowProdutos(false)}>Fechar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Modal Clientes */}
      <Portal>
        <Dialog visible={showClientes} onDismiss={() => setShowClientes(false)} style={styles.dialog}>
          <Dialog.Title>Selecionar cliente</Dialog.Title>
          <Dialog.Content>
            <Searchbar placeholder="Buscar cliente..." value={searchCliente} onChangeText={setSearchCliente} style={{ marginBottom: spacing.sm }} />
            <FlatList
              data={clientesDisponiveis}
              keyExtractor={(item) => String(item.id)}
              style={{ maxHeight: 300 }}
              renderItem={({ item }) => (
                <List.Item title={item.nome} description={item.telefone} onPress={() => handleSelectCliente(item)} />
              )}
            />
            <Button mode="text" onPress={() => { store.setCliente(null); setShowClientes(false); }}>
              Sem cliente (balcao)
            </Button>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowClientes(false)}>Fechar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={2000}>{snackMsg}</Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl, gap: spacing.md },
  section: { marginBottom: spacing.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  descontoRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  button: { minHeight: 48, justifyContent: 'center' },
  navButtons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  navBtn: { flex: 1, minHeight: 48, justifyContent: 'center' },
  dialog: { maxHeight: '80%' },
});
