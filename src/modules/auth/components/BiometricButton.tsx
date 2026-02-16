import React from 'react';
import { StyleSheet } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';

interface BiometricButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

export function BiometricButton({ onPress, disabled }: BiometricButtonProps) {
  const theme = useTheme();

  return (
    <IconButton
      icon="fingerprint"
      size={48}
      iconColor={theme.colors.primary}
      style={[styles.button, { backgroundColor: theme.colors.surfaceVariant }]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Autenticar com biometria"
    />
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 48,
  },
});
