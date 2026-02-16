import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import type { VendasStackParamList } from './types';
import {
  VendaListScreen,
  NovaVendaScreen,
  VendaDetailScreen,
} from './PlaceholderScreens';

const Stack = createNativeStackNavigator<VendasStackParamList>();

export function VendasNavigator() {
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
        name="VendaList"
        component={VendaListScreen}
        options={{ title: 'Vendas' }}
      />
      <Stack.Screen
        name="NovaVenda"
        component={NovaVendaScreen}
        options={{ title: 'Nova Venda' }}
      />
      <Stack.Screen
        name="VendaDetail"
        component={VendaDetailScreen}
        options={{ title: 'Detalhes da Venda' }}
      />
    </Stack.Navigator>
  );
}
