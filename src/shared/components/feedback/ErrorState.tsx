import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, Button, Icon, useTheme } from 'react-native-paper';
import { spacing } from '../../theme';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = 'Ocorreu um erro. Tente novamente.',
  onRetry,
}: ErrorStateProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Icon source="alert-circle-outline" size={64} color={theme.colors.error} />
      <Text
        variant="titleMedium"
        style={[styles.message, { color: theme.colors.onSurface }]}
      >
        {message}
      </Text>
      {onRetry && (
        <Button mode="contained" onPress={onRetry} style={styles.button}>
          Tentar novamente
        </Button>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  message: {
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.lg,
  },
});
