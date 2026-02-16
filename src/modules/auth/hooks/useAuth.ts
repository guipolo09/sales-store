import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { AppStateStatus } from 'react-native';
import { useAuthStore } from '../store/authStore';
import * as authService from '../services/authService';

const AUTO_LOCK_TIMEOUT = 5 * 60 * 1000;

export function useAuth() {
  const store = useAuthStore();
  const backgroundTimestamp = useRef<number | null>(null);
  const [remainingLockTime, setRemainingLockTime] = useState(0);

  const isLocked = store.checkLock();

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isLocked && store.lockUntil !== null) {
      interval = setInterval(() => {
        const remaining = store.lockUntil !== null
          ? Math.max(0, store.lockUntil - Date.now())
          : 0;
        setRemainingLockTime(remaining);

        if (remaining <= 0) {
          store.resetFailedAttempts();
          setRemainingLockTime(0);
        }
      }, 1000);
    } else {
      setRemainingLockTime(0);
    }

    return () => {
      if (interval !== null) {
        clearInterval(interval);
      }
    };
  }, [isLocked, store.lockUntil, store]);

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        backgroundTimestamp.current = Date.now();
      } else if (nextState === 'active' && backgroundTimestamp.current !== null) {
        const elapsed = Date.now() - backgroundTimestamp.current;
        backgroundTimestamp.current = null;

        if (elapsed >= AUTO_LOCK_TIMEOUT && store.isAuthenticated) {
          store.logout();
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [store]);

  const login = useCallback(async (pin: string): Promise<boolean> => {
    if (store.checkLock()) {
      return false;
    }

    const valid = await authService.verifyPin(pin);
    if (valid) {
      store.login();
      return true;
    }

    store.incrementFailedAttempts();
    return false;
  }, [store]);

  const loginBiometric = useCallback(async (): Promise<boolean> => {
    if (store.checkLock()) {
      return false;
    }

    const success = await authService.authenticateBiometric();
    if (success) {
      store.login();
      return true;
    }
    return false;
  }, [store]);

  const setupPin = useCallback(async (pin: string): Promise<void> => {
    await authService.savePin(pin);
    store.setIsPinSet(true);
  }, [store]);

  return {
    isAuthenticated: store.isAuthenticated,
    isBiometricEnabled: store.isBiometricEnabled,
    isPinSet: store.isPinSet,
    failedAttempts: store.failedAttempts,
    isLocked,
    remainingLockTime,
    login,
    loginBiometric,
    setupPin,
    logout: store.logout,
    toggleBiometric: store.toggleBiometric,
  };
}
