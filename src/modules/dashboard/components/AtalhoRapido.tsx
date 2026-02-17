import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';
import { spacing } from '../../../shared/theme';

interface Props {
  icon: string;
  label: string;
  onPress: () => void;
}

export const AtalhoRapido = memo(function AtalhoRapido({ icon, label, onPress }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.container} accessibilityLabel={label}>
      <IconButton
        icon={icon}
        mode="contained"
        size={28}
        onPress={onPress}
        containerColor={theme.colors.primaryContainer}
        iconColor={theme.colors.onPrimaryContainer}
      />
      <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { alignItems: 'center', width: 72, gap: spacing.xs },
});
