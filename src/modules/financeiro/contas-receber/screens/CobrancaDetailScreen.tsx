import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Linking } from 'react-native';
import { Card, Text, Button, List, Divider, useTheme } from 'react-native-paper';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { cobrancaRepository, Cobranca, PagamentoRecebido } from '../../../../database/repositories/cobrancaRepository';
import { clienteRepository } from '../../../../database/repositories/clienteRepository';
import { formatCurrency, formatDate } from '../../../../shared/utils/formatters';
import { spacing } from '../../../../shared/theme';

type Route = RouteProp<FinanceiroStackParamList, 'CobrancaDetail'>;
type Nav = NativeStackNavigationProp<FinanceiroStackParamList, 'CobrancaDetail'>;

export function CobrancaDetailScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const { cobrancaId } = route.params;

  const [cobranca, setCobranca] = useState<Cobranca | null>(null);
  const [pagamentos, setPagamentos] = useState<PagamentoRecebido[]>([]);

  const load = () => {
    setCobranca(cobrancaRepository.findById(cobrancaId));
    setPagamentos(cobrancaRepository.getPagamentos(cobrancaId));
  };

  useEffect(() => { load(); }, [cobrancaId]);

  const enviarWhatsApp = () => {
    if (!cobranca?.cliente_id) return;
    const cliente = clienteRepository.findById(cobranca.cliente_id);
    if (!cliente?.telefone) return;
    const tel = cliente.telefone.replace(/\D/g, '');
    const msg = `Ola ${cliente.nome}, tudo bem?\n\nPassando para lembrar da parcela ${cobranca.numero_parcela}/${cobranca.total_parcelas} no valor de ${formatCurrency(cobranca.valor)}, com vencimento em ${formatDate(cobranca.data_vencimento)}.\n\nObrigado!`;
    Linking.openURL(`whatsapp://send?phone=55${tel}&text=${encodeURIComponent(msg)}`);
  };

  if (!cobranca) return null;

  const valorRestante = cobranca.valor - cobranca.valor_pago;
  const isPendente = cobranca.status === 'pendente' || cobranca.status === 'vencido';

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
              {formatCurrency(cobranca.valor)}
            </Text>
            <Text variant="bodyMedium">Parcela {cobranca.numero_parcela} de {cobranca.total_parcelas}</Text>
            <Text variant="bodyMedium">Vencimento: {formatDate(cobranca.data_vencimento)}</Text>
            {cobranca.valor_pago > 0 && (
              <Text variant="bodyMedium">Pago: {formatCurrency(cobranca.valor_pago)} | Restante: {formatCurrency(valorRestante)}</Text>
            )}
            <Text variant="bodyMedium" style={{
              color: cobranca.status === 'vencido' ? theme.colors.error :
                cobranca.status === 'pago' ? '#2E7D32' : theme.colors.onSurfaceVariant,
              fontWeight: '600', marginTop: spacing.sm,
            }}>
              Status: {cobranca.status.toUpperCase()}
            </Text>
          </Card.Content>
        </Card>

        {isPendente && (
          <View style={styles.actions}>
            <Button mode="contained" icon="cash" onPress={() => navigation.navigate('RegistrarPagamento', { cobrancaId })} style={styles.btn}>
              Registrar pagamento
            </Button>
            {cobranca.cliente_id && (
              <Button mode="contained-tonal" icon="whatsapp" onPress={enviarWhatsApp} style={styles.btn}>
                Lembrete
              </Button>
            )}
          </View>
        )}

        <Divider style={{ marginVertical: spacing.lg }} />
        <Text variant="titleSmall" style={{ marginBottom: spacing.sm }}>Historico de pagamentos</Text>
        {pagamentos.length === 0 ? (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Nenhum pagamento registrado</Text>
        ) : (
          pagamentos.map((p) => (
            <List.Item
              key={p.id}
              title={formatCurrency(p.valor)}
              description={`${p.forma} - ${formatDate(p.created_at)}`}
              left={(props) => <List.Icon {...props} icon="check-circle" color="#2E7D32" />}
            />
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
  card: { marginBottom: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.sm },
  btn: { flex: 1, minHeight: 48, justifyContent: 'center' },
});
