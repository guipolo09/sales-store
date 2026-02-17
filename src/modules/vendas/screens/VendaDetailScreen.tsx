import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { Card, Text, Button, List, Divider, Snackbar, useTheme } from 'react-native-paper';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { VendasStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { ConfirmDialog } from '../../../shared/components/feedback/ConfirmDialog';
import { vendaRepository, VendaCompleta } from '../../../database/repositories/vendaRepository';
import { formatCurrency, formatDateTime } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

type Route = RouteProp<VendasStackParamList, 'VendaDetail'>;

const formaLabels: Record<string, string> = {
  dinheiro: 'Dinheiro', pix: 'PIX', cartao_credito: 'Cartao Credito', cartao_debito: 'Cartao Debito', fiado: 'Fiado',
};

export function VendaDetailScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation();
  const theme = useTheme();
  const { vendaId } = route.params;

  const [venda, setVenda] = useState<VendaCompleta | null>(null);
  const [showCancelar, setShowCancelar] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');

  useEffect(() => {
    setVenda(vendaRepository.getWithItems(vendaId));
  }, [vendaId]);

  const handleCancelar = () => {
    try {
      vendaRepository.cancelar(vendaId);
      setVenda(vendaRepository.getWithItems(vendaId));
      setSnackMsg('Venda cancelada com sucesso!');
    } catch (err: unknown) {
      setSnackMsg(err instanceof Error ? err.message : 'Erro ao cancelar');
    }
    setShowCancelar(false);
  };

  if (!venda) return null;

  const canCancel = venda.status === 'concluida' &&
    Math.floor((Date.now() - new Date(venda.created_at).getTime()) / (1000 * 60 * 60 * 24)) <= 7;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.row}>
              <Text variant="titleLarge" style={{ color: theme.colors.primary }}>{formatCurrency(venda.total)}</Text>
              {venda.status === 'cancelada' && (
                <Text variant="labelLarge" style={{ color: theme.colors.error }}>CANCELADA</Text>
              )}
            </View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{formatDateTime(venda.created_at)}</Text>
            {venda.cliente_nome && <Text variant="bodyMedium" style={{ marginTop: spacing.sm }}>Cliente: {venda.cliente_nome}</Text>}
            <Text variant="bodyMedium">Pagamento: {formaLabels[venda.forma_pagamento]}{venda.parcelas > 1 ? ` (${venda.parcelas}x)` : ''}</Text>
            {venda.observacoes && <Text variant="bodySmall" style={{ marginTop: spacing.sm }}>{venda.observacoes}</Text>}
          </Card.Content>
        </Card>

        <Text variant="titleSmall" style={{ marginBottom: spacing.sm }}>Itens</Text>
        {venda.itens.map((item) => (
          <List.Item
            key={item.id}
            title={item.produto_nome}
            description={`${item.quantidade}x ${formatCurrency(item.preco_unitario)}${item.desconto_item > 0 ? ` (-${formatCurrency(item.desconto_item)})` : ''}`}
            right={() => <Text variant="titleSmall">{formatCurrency(item.subtotal)}</Text>}
          />
        ))}

        <Divider style={{ marginVertical: spacing.md }} />
        <View style={styles.totals}>
          <View style={styles.totalRow}><Text>Subtotal</Text><Text>{formatCurrency(venda.subtotal)}</Text></View>
          {venda.desconto > 0 && <View style={styles.totalRow}><Text>Desconto</Text><Text>-{formatCurrency(venda.desconto)}</Text></View>}
          <View style={styles.totalRow}><Text variant="titleMedium">Total</Text><Text variant="titleMedium" style={{ color: theme.colors.primary }}>{formatCurrency(venda.total)}</Text></View>
        </View>

        {canCancel && (
          <Button mode="outlined" textColor={theme.colors.error} onPress={() => setShowCancelar(true)} style={styles.cancelBtn}>
            Cancelar venda
          </Button>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={showCancelar}
        title="Cancelar venda"
        message="O estoque sera estornado e as cobrancas pendentes serao canceladas. Deseja continuar?"
        destructive
        confirmLabel="Cancelar venda"
        onConfirm={handleCancelar}
        onCancel={() => setShowCancelar(false)}
      />

      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={3000}>{snackMsg}</Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
  card: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totals: { gap: spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  cancelBtn: { marginTop: spacing.xl, minHeight: 48, justifyContent: 'center' },
});
