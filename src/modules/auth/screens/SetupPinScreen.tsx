import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { spacing } from '../../../shared/theme';
import { PinInput } from '../components/PinInput';
import { useAuth } from '../hooks/useAuth';
import * as authService from '../services/authService';

type Step = 'create' | 'confirm';

export function SetupPinScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const { setupPin, toggleBiometric } = useAuth();

  const [step, setStep] = useState<Step>('create');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState('');
  const [showBiometricOption, setShowBiometricOption] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  const handleFirstPin = useCallback((pin: string) => {
    setFirstPin(pin);
    setError('');
    setStep('confirm');
  }, []);

  const handleConfirmPin = useCallback(async (pin: string) => {
    if (pin !== firstPin) {
      setError('Os PINs n\u00E3o coincidem. Tente novamente.');
      setStep('create');
      setFirstPin('');
      return;
    }

    await setupPin(pin);

    const available = await authService.checkBiometricAvailable();
    setBiometricAvailable(available);

    if (available) {
      setShowBiometricOption(true);
    } else {
      navigateForward();
    }
  }, [firstPin, setupPin]);

  const handleEnableBiometric = useCallback(async () => {
    await authService.saveBiometricPreference(true);
    toggleBiometric(true);
    navigateForward();
  }, [toggleBiometric]);

  const handleSkipBiometric = useCallback(() => {
    navigateForward();
  }, []);

  const navigateForward = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  if (showBiometricOption && biometricAvailable) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onBackground }]}>
          Ativar biometria?
        </Text>
        <Text variant="bodyMedium" style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          Use sua impress\u00E3o digital para acessar o app mais rapidamente.
        </Text>
        <View style={styles.buttonGroup}>
          <Button
            mode="contained"
            onPress={handleEnableBiometric}
            style={styles.button}
          >
            Ativar
          </Button>
          <Button
            mode="outlined"
            onPress={handleSkipBiometric}
            style={styles.button}
          >
            Pular
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onBackground }]}>
        {step === 'create' ? 'Crie seu PIN' : 'Confirme seu PIN'}
      </Text>
      <Text variant="bodyMedium" style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
        {step === 'create'
          ? 'Escolha um PIN de 4 d\u00EDgitos para proteger o app.'
          : 'Digite o PIN novamente para confirmar.'}
      </Text>
      <PinInput
        onComplete={step === 'create' ? handleFirstPin : handleConfirmPin}
        error={error}
      />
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
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: spacing.xxl,
    textAlign: 'center',
  },
  buttonGroup: {
    gap: spacing.md,
    width: '100%',
    maxWidth: 300,
  },
  button: {
    minHeight: 48,
    justifyContent: 'center',
  },
});
