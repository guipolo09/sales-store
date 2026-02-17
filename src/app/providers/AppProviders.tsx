import React, { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { lightTheme, darkTheme } from '../../shared/theme';
import { ErrorBoundary } from '../../shared/components/ErrorBoundary';
import { useUserPreferencesStore } from '../../modules/perfil/store/userPreferencesStore';

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const colorScheme = useColorScheme();
  const themeMode = useUserPreferencesStore((s) => s.themeMode);
  const isDark =
    themeMode === 'auto' ? colorScheme === 'dark' : themeMode === 'dark';
  const paperTheme = isDark ? darkTheme : lightTheme;

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: paperTheme.colors.primary,
        background: paperTheme.colors.background,
        card: paperTheme.colors.surface,
        text: paperTheme.colors.onSurface,
        border: paperTheme.colors.outlineVariant,
        notification: paperTheme.colors.error,
      },
    };
  }, [isDark, paperTheme]);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <NavigationContainer theme={navigationTheme}>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
