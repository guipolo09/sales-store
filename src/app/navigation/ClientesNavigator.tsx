import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import type { ClientesStackParamList } from './types';
import {
  ClienteListScreen,
  ClienteFormScreen,
  ClienteDetailScreen,
} from './PlaceholderScreens';

const Stack = createNativeStackNavigator<ClientesStackParamList>();

export function ClientesNavigator() {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.onSurface,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen
        name="ClienteList"
        component={ClienteListScreen}
        options={{ title: 'Clientes' }}
      />
      <Stack.Screen
        name="ClienteForm"
        component={ClienteFormScreen}
        options={{ title: 'Cliente' }}
      />
      <Stack.Screen
        name="ClienteDetail"
        component={ClienteDetailScreen}
        options={{ title: 'Detalhes do Cliente' }}
      />
    </Stack.Navigator>
  );
}
