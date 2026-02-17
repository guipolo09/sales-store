import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Card, Text, Chip, FAB, Snackbar, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { EmptyState } from '../../../../shared/components/feedback/EmptyState';
import { ConfirmDialog } from '../../../../shared/components/feedback/ConfirmDialog';
import { useContasPagarStore } from '../store/contasPagarStore';
import { despesaRepository, StatusDespesa } from '../../../../database/repositories/despesaRepository';
import { formatCurrency, formatDate } from '../../../../shared/utils/formatters';
import { spacing } from '../../../../shared/theme';

type Nav = NativeStackNavigationProp<FinanceiroStackParamList, 'DespesaList'>;

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  pendente: { label: 'Pendente', color: '#F57F17', bg: '#FFF9C4' },
  vencido: { label: 'Vencido', color: '#B71C1C', bg: '#FFCDD2' },
  pago: { label: 'Pago', color: '#2E7D32', bg: '#C8E6C9' },
};

const filtros: { key: StatusDespesa | 'todas'; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'pendente', label: 'Pendentes' },
  { key: 'vencido', label: 'Vencidas' },
  { key: 'pago', label: 'Pagas' },
];

export function DespesaListScreen() {
  const navigation = useNavigation<Nav>();
  const { despesas, filtroStatus, loading, loadDespesas, setFiltroStatus } = useContasPagarStore();
  const [payId, setPayId] = useState<number | null>(null);
  const [showRecorrente, setShowRecorrente] = useState<number | null>(null);
  const [snackMsg, setSnackMsg] = useState('');

  useEffect(() => { loadDespesas(); }, []);

  const handlePagar = (id: number) => {
    const d = despesaRepository.findById(id);
    despesaRepository.marcarComoPaga(id);
    if (d && d.recorrencia !== 'unica') {
      setShowRecorrente(id);
    } else {
      loadDespesas();
      setSnackMsg('Despesa paga!');
    }
    setPayId(null);
  };

  const handleCriarProxima = () => {
    if (showRecorrente) {
      despesaRepository.criarProximaRecorrente(showRecorrente);
    }
    setShowRecorrente(null);
    loadDespesas();
    setSnackMsg('Despesa paga! Proxima criada.');
  };

  return (
    <Screen padded={false}>
      <View style={styles.chips}>
        {filtros.map((f) => (
          <Chip key={f.key} selected={filtroStatus === f.key} onPress={() => setFiltroStatus(f.key)}>
            {f.label}
          </Chip>
        ))}
      </View>
      <FlatList
        data={despesas}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, despesas.length === 0 && { flex: 1 }]}
        onRefresh={loadDespesas}
        refreshing={loading}
        renderItem={({ item }) => {
          const cfg = statusConfig[item.status] ?? statusConfig.pendente;
          return (
            <Card style={styles.card} onPress={() => navigation.navigate('DespesaForm', { despesaId: item.id })}>
              <Card.Content style={styles.cardContent}>
                <View style={styles.cardInfo}>
                  <Text variant="titleSmall" numberOfLines={1}>{item.descricao}</Text>
                  <Text variant="bodySmall">Venc: {formatDate(item.data_vencimento)}</Text>
                  {item.recorrencia !== 'unica' && <Text variant="bodySmall">Recorrencia: {item.recorrencia}</Text>}
                </View>
                <View style={styles.cardRight}>
                  <Text variant="titleSmall">{formatCurrency(item.valor)}</Text>
                  <Chip compact textStyle={{ fontSize: 10, color: cfg.color }} style={{ backgroundColor: cfg.bg }}>{cfg.label}</Chip>
                  {item.status !== 'pago' && (
                    <Chip compact icon="check" onPress={() => setPayId(item.id)} textStyle={{ fontSize: 10 }}>Pagar</Chip>
                  )}
                </View>
              </Card.Content>
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="cash-minus" title="Nenhuma despesa" description="Toque no + para adicionar" />}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('DespesaForm', {})} />

      <ConfirmDialog
        visible={!!payId}
        title="Pagar despesa"
        message="Marcar esta despesa como paga?"
        confirmLabel="Pagar"
        onConfirm={() => payId && handlePagar(payId)}
        onCancel={() => setPayId(null)}
      />
      <ConfirmDialog
        visible={!!showRecorrente}
        title="Despesa recorrente"
        message="Deseja gerar a proxima despesa automaticamente?"
        confirmLabel="Gerar proxima"
        cancelLabel="Nao"
        onConfirm={handleCriarProxima}
        onCancel={() => { setShowRecorrente(null); loadDespesas(); setSnackMsg('Despesa paga!'); }}
      />
      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={2000}>{snackMsg}</Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  list: { padding: spacing.lg, paddingBottom: 80 },
  card: { marginBottom: spacing.sm },
  cardContent: { flexDirection: 'row', justifyContent: 'space-between' },
  cardInfo: { flex: 1 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  fab: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
});
