import React from 'react';
import { useAuthStore } from '../../modules/auth/store/authStore';
import { AuthNavigator } from './AuthNavigator';
import { TabNavigator } from './TabNavigator';

export function AppNavigator() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isPinSet = useAuthStore((state) => state.isPinSet);

  if (!isPinSet) {
    return <AuthNavigator initialRoute="SetupPin" />;
  }

  if (!isAuthenticated) {
    return <AuthNavigator initialRoute="Login" />;
  }

  return <TabNavigator />;
}
