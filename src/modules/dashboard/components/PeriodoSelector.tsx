import React, { memo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import { Periodo } from '../hooks/useDashboardData';
import { spacing } from '../../../shared/theme';

const PERIODOS: Array<{ key: Periodo; label: string }> = [
  { key: 'hoje', label: 'Hoje' },
  { key: 'semana', label: 'Semana' },
  { key: 'mes', label: 'Este mes' },
  { key: 'mes_passado', label: 'Mes passado' },
];

interface Props {
  periodo: Periodo;
  onSelect: (p: Periodo) => void;
}

export const PeriodoSelector = memo(function PeriodoSelector({ periodo, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {PERIODOS.map((p) => (
        <Chip
          key={p.key}
          selected={periodo === p.key}
          onPress={() => onSelect(p.key)}
          style={styles.chip}
          accessibilityLabel={`Periodo ${p.label}`}
        >
          {p.label}
        </Chip>
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingVertical: spacing.sm },
  chip: { marginRight: spacing.xs },
});
