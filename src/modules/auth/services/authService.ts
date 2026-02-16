import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

const PIN_KEY = 'user_pin';
const BIOMETRIC_PREF_KEY = 'biometric_enabled';

export function hashPin(pin: string): string {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  const positiveHash = Math.abs(hash);
  return positiveHash.toString(36);
}

export async function savePin(pin: string): Promise<void> {
  const hashed = hashPin(pin);
  await SecureStore.setItemAsync(PIN_KEY, hashed);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  if (stored === null) {
    return false;
  }
  const hashed = hashPin(pin);
  return hashed === stored;
}

export async function isPinConfigured(): Promise<boolean> {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  return stored !== null;
}

export async function checkBiometricAvailable(): Promise<boolean> {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  if (!compatible) {
    return false;
  }
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
}

export async function authenticateBiometric(): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Autentique-se para continuar',
    cancelLabel: 'Cancelar',
    disableDeviceFallback: true,
  });
  return result.success;
}

export async function saveBiometricPreference(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRIC_PREF_KEY, enabled ? 'true' : 'false');
}

export async function getBiometricPreference(): Promise<boolean> {
  const value = await SecureStore.getItemAsync(BIOMETRIC_PREF_KEY);
  return value === 'true';
}
