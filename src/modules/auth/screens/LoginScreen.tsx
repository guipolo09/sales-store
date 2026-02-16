import React, { useEffect, useCallback, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { spacing } from '../../../shared/theme';
import { PinInput } from '../components/PinInput';
import { BiometricButton } from '../components/BiometricButton';
import { useAuth } from '../hooks/useAuth';

export function LoginScreen() {
  const theme = useTheme();
  const {
    isBiometricEnabled,
    isLocked,
    remainingLockTime,
    login,
    loginBiometric,
  } = useAuth();

  const [error, setError] = useState('');

  const formatTime = useCallback((ms: number): string => {
    const seconds = Math.ceil(ms / 1000);
    return `${seconds}s`;
  }, []);

  const handlePinComplete = useCallback(async (pin: string) => {
    setError('');
    const success = await login(pin);
    if (!success) {
      setError('PIN incorreto. Tente novamente.');
    }
  }, [login]);

  const handleBiometric = useCallback(async () => {
    const success = await loginBiometric();
    if (!success) {
      setError('Falha na autentica\u00E7\u00E3o biom\u00E9trica.');
    }
  }, [loginBiometric]);

  useEffect(() => {
    if (isBiometricEnabled && !isLocked) {
      void handleBiometric();
    }
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onBackground }]}>
        Digite seu PIN
      </Text>

      {isLocked ? (
        <View style={styles.lockContainer}>
          <Text variant="bodyLarge" style={[styles.lockText, { color: theme.colors.error }]}>
            App bloqueado
          </Text>
          <Text variant="bodyMedium" style={[styles.lockTimer, { color: theme.colors.onSurfaceVariant }]}>
            Tente novamente em {formatTime(remainingLockTime)}
          </Text>
        </View>
      ) : (
        <>
          <PinInput
            onComplete={handlePinComplete}
            error={error}
          />

          {isBiometricEnabled ? (
            <View style={styles.biometricContainer}>
              <BiometricButton onPress={handleBiometric} />
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  title: {
    marginBottom: spacing.xxl,
    textAlign: 'center',
  },
  lockContainer: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  lockText: {
    fontWeight: '600',
  },
  lockTimer: {
    textAlign: 'center',
  },
  biometricContainer: {
    marginTop: spacing.xxl,
  },
});
