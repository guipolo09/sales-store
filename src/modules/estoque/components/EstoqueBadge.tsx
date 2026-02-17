import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { spacing, borderRadius } from '../../../shared/theme';

interface EstoqueBadgeProps {
  quantidade: number;
  minimo: number;
}

export function EstoqueBadge({ quantidade, minimo }: EstoqueBadgeProps) {
  const theme = useTheme();
  const isCritical = quantidade <= minimo;
  const isWarning = !isCritical && quantidade <= minimo * 2;

  const bgColor = isCritical
    ? '#FFCDD2'
    : isWarning
      ? '#FFF9C4'
      : '#C8E6C9';

  const textColor = isCritical
    ? '#B71C1C'
    : isWarning
      ? '#F57F17'
      : '#2E7D32';

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={[styles.text, { color: textColor }]}>
        {quantidade} un.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
