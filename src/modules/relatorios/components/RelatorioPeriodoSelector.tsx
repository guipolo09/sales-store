import React, { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { getMonthRange, getCurrentMonthRange } from '../../../shared/utils/dateHelpers';
import { spacing } from '../../../shared/theme';

interface Props {
  periodo: { inicio: string; fim: string };
  onMudar: (inicio: string, fim: string) => void;
}

export const RelatorioPeriodoSelector = memo(function RelatorioPeriodoSelector({ periodo, onMudar }: Props) {
  const theme = useTheme();
  const [mesOffset, setMesOffset] = useState(0);

  const navegarMes = (delta: number) => {
    const novoOffset = mesOffset + delta;
    setMesOffset(novoOffset);
    const d = new Date();
    d.setMonth(d.getMonth() + novoOffset);
    const r = getMonthRange(d.getFullYear(), d.getMonth() + 1);
    onMudar(r.start, r.end);
  };

  const getMesLabel = () => {
    const d = new Date();
    d.setMonth(d.getMonth() + mesOffset);
    return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  };

  return (
    <View style={styles.container}>
      <Button icon="chevron-left" onPress={() => navegarMes(-1)} compact accessibilityLabel="Mes anterior">{''}</Button>
      <Text variant="titleMedium" style={{ textTransform: 'capitalize' }}>{getMesLabel()}</Text>
      <Button icon="chevron-right" onPress={() => navegarMes(1)} compact disabled={mesOffset >= 0} accessibilityLabel="Proximo mes">{''}</Button>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm, gap: spacing.md },
});
