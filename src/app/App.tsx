import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProviders } from './providers/AppProviders';
import { AppNavigator } from './navigation/AppNavigator';
import { getDatabase } from '../database/connection';
import { Loading } from '../shared/components/feedback/Loading';

function AppContent() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        await getDatabase();
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
      setIsReady(true);
    }
    init();
  }, []);

  if (!isReady) {
    return <Loading message="Carregando..." />;
  }

  return (
    <>
      <StatusBar style="auto" />
      <AppNavigator />
    </>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
