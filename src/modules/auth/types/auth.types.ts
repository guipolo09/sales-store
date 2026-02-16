export interface AuthState {
  isAuthenticated: boolean;
  isBiometricEnabled: boolean;
  isPinSet: boolean;
  failedAttempts: number;
  lockUntil: number | null;
}

export interface AuthActions {
  login: () => void;
  logout: () => void;
  setIsPinSet: (value: boolean) => void;
  incrementFailedAttempts: () => void;
  resetFailedAttempts: () => void;
  toggleBiometric: (enabled: boolean) => void;
  checkLock: () => boolean;
}

export type AuthStore = AuthState & AuthActions;
