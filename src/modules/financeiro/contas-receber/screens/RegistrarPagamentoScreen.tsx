import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { TextInput, Button, RadioButton, Text, Card, Snackbar, useTheme } from 'react-native-paper';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { cobrancaRepository, Cobranca } from '../../../../database/repositories/cobrancaRepository';
import { formatCurrency } from '../../../../shared/utils/formatters';
import { spacing } from '../../../../shared/theme';

type Route = RouteProp<FinanceiroStackParamList, 'RegistrarPagamento'>;

export function RegistrarPagamentoScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation();
  const theme = useTheme();
  const { cobrancaId } = route.params;

  const [cobranca, setCobranca] = useState<Cobranca | null>(null);
  const [tipo, setTipo] = useState<'total' | 'parcial'>('total');
  const [valor, setValor] = useState('');
  const [forma, setForma] = useState('pix');
  const [observacao, setObservacao] = useState('');
  const [snackMsg, setSnackMsg] = useState('');

  useEffect(() => {
    const c = cobrancaRepository.findById(cobrancaId);
    setCobranca(c);
    if (c) setValor(String(c.valor - c.valor_pago));
  }, [cobrancaId]);

  const handleSave = () => {
    if (!cobranca) return;
    try {
      if (tipo === 'total') {
        cobrancaRepository.registrarPagamentoTotal(cobrancaId, forma);
      } else {
        const v = parseFloat(valor);
        if (!v || v <= 0) return;
        cobrancaRepository.registrarPagamentoParcial(cobrancaId, v, forma, observacao || undefined);
      }
      navigation.goBack();
    } catch (err: unknown) {
      setSnackMsg(err instanceof Error ? err.message : 'Erro ao registrar');
    }
  };

  if (!cobranca) return null;
  const restante = cobranca.valor - cobranca.valor_pago;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleSmall">Parcela {cobranca.numero_parcela}/{cobranca.total_parcelas}</Text>
            <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>{formatCurrency(restante)}</Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Valor restante</Text>
          </Card.Content>
        </Card>

        <Text variant="titleSmall" style={{ marginBottom: spacing.sm }}>Tipo de pagamento</Text>
        <RadioButton.Group value={tipo} onValueChange={(v) => { setTipo(v as 'total' | 'parcial'); if (v === 'total') setValor(String(restante)); }}>
          <RadioButton.Item label={`Pagamento total (${formatCurrency(restante)})`} value="total" />
          <RadioButton.Item label="Pagamento parcial" value="parcial" />
        </RadioButton.Group>

        {tipo === 'parcial' && (
          <TextInput label="Valor" value={valor} onChangeText={setValor} keyboardType="numeric" mode="outlined" left={<TextInput.Affix text="R$" />} style={{ marginTop: spacing.sm }} />
        )}

        <Text variant="titleSmall" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>Forma de recebimento</Text>
        <RadioButton.Group value={forma} onValueChange={setForma}>
          <RadioButton.Item label="PIX" value="pix" />
          <RadioButton.Item label="Dinheiro" value="dinheiro" />
          <RadioButton.Item label="Cartao" value="cartao" />
        </RadioButton.Group>

        <TextInput label="Observacao (opcional)" value={observacao} onChangeText={setObservacao} mode="outlined" multiline style={{ marginTop: spacing.md }} />

        <Button mode="contained" onPress={handleSave} style={styles.button}>
          Registrar pagamento
        </Button>
      </ScrollView>
      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={3000}>{snackMsg}</Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
  card: { marginBottom: spacing.lg },
  button: { marginTop: spacing.xl, minHeight: 48, justifyContent: 'center' },
});
