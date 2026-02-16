import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProviders } from './providers/AppProviders';
import { AppNavigator } from './navigation/AppNavigator';
import { getDatabase } from '../database/connection';
import { Loading } from '../shared/components/feedback/Loading';

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function init() {
      await getDatabase();
      setIsReady(true);
    }
    init();
  }, []);

  if (!isReady) {
    return <Loading message="Carregando..." />;
  }

  return (
    <AppProviders>
      <StatusBar style="auto" />
      <AppNavigator />
    </AppProviders>
  );
}
