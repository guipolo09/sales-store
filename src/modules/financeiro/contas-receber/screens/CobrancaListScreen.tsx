import React, { useEffect, useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Card, Text, Chip, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { EmptyState } from '../../../../shared/components/feedback/EmptyState';
import { useCobrancaStore } from '../store/cobrancaStore';
import { StatusCobranca } from '../../../../database/repositories/cobrancaRepository';
import { formatCurrency, formatDate } from '../../../../shared/utils/formatters';
import { spacing } from '../../../../shared/theme';

type Nav = NativeStackNavigationProp<FinanceiroStackParamList, 'CobrancaList'>;

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  pendente: { label: 'Pendente', color: '#F57F17', bg: '#FFF9C4' },
  vencido: { label: 'Vencido', color: '#B71C1C', bg: '#FFCDD2' },
  pago: { label: 'Pago', color: '#2E7D32', bg: '#C8E6C9' },
  cancelado: { label: 'Cancelado', color: '#616161', bg: '#E0E0E0' },
};

const filtros: { key: StatusCobranca | 'todas'; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'pendente', label: 'Pendentes' },
  { key: 'vencido', label: 'Vencidas' },
  { key: 'pago', label: 'Pagas' },
];

export function CobrancaListScreen() {
  const navigation = useNavigation<Nav>();
  const { cobrancas, filtroStatus, loading, loadCobrancas, setFiltroStatus } = useCobrancaStore();

  useEffect(() => { loadCobrancas(); }, []);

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
        data={cobrancas}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, cobrancas.length === 0 && { flex: 1 }]}
        onRefresh={loadCobrancas}
        refreshing={loading}
        renderItem={({ item }) => {
          const cfg = statusConfig[item.status] ?? statusConfig.pendente;
          return (
            <Card style={styles.card} onPress={() => navigation.navigate('CobrancaDetail', { cobrancaId: item.id })}>
              <Card.Content style={styles.cardContent}>
                <View style={styles.cardInfo}>
                  <Text variant="titleSmall">Parcela {item.numero_parcela}/{item.total_parcelas}</Text>
                  <Text variant="bodySmall">Venc: {formatDate(item.data_vencimento)}</Text>
                </View>
                <View style={styles.cardRight}>
                  <Text variant="titleSmall">{formatCurrency(item.valor)}</Text>
                  <Chip compact textStyle={{ fontSize: 10, color: cfg.color }} style={{ backgroundColor: cfg.bg }}>
                    {cfg.label}
                  </Chip>
                </View>
              </Card.Content>
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="cash-check" title="Nenhuma cobranca" />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.sm },
  list: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  card: { marginBottom: spacing.sm },
  cardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardInfo: {},
  cardRight: { alignItems: 'flex-end', gap: 4 },
});
