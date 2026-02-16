import { create } from 'zustand';
import type { AuthStore } from '../types/auth.types';

const LOCK_DURATION = 30000;
const MAX_FAILED_ATTEMPTS = 5;

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  isBiometricEnabled: false,
  isPinSet: false,
  failedAttempts: 0,
  lockUntil: null,

  login: () => {
    set({
      isAuthenticated: true,
      failedAttempts: 0,
      lockUntil: null,
    });
  },

  logout: () => {
    set({ isAuthenticated: false });
  },

  setIsPinSet: (value: boolean) => {
    set({ isPinSet: value });
  },

  incrementFailedAttempts: () => {
    const current = get().failedAttempts + 1;
    if (current >= MAX_FAILED_ATTEMPTS) {
      set({
        failedAttempts: current,
        lockUntil: Date.now() + LOCK_DURATION,
      });
    } else {
      set({ failedAttempts: current });
    }
  },

  resetFailedAttempts: () => {
    set({ failedAttempts: 0, lockUntil: null });
  },

  toggleBiometric: (enabled: boolean) => {
    set({ isBiometricEnabled: enabled });
  },

  checkLock: () => {
    const { lockUntil } = get();
    if (lockUntil === null) {
      return false;
    }
    if (Date.now() >= lockUntil) {
      set({ lockUntil: null, failedAttempts: 0 });
      return false;
    }
    return true;
  },
}));
