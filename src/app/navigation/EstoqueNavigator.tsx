import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import type { EstoqueStackParamList } from './types';
import {
  ProdutoListScreen,
  ProdutoFormScreen,
  ProdutoDetailScreen,
  CategoriaListScreen,
  CategoriaFormScreen,
  MovimentacaoListScreen,
  EstoqueAlertasScreen,
} from './PlaceholderScreens';

const Stack = createNativeStackNavigator<EstoqueStackParamList>();

export function EstoqueNavigator() {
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
        name="ProdutoList"
        component={ProdutoListScreen}
        options={{ title: 'Produtos' }}
      />
      <Stack.Screen
        name="ProdutoForm"
        component={ProdutoFormScreen}
        options={{ title: 'Produto' }}
      />
      <Stack.Screen
        name="ProdutoDetail"
        component={ProdutoDetailScreen}
        options={{ title: 'Detalhes do Produto' }}
      />
      <Stack.Screen
        name="CategoriaList"
        component={CategoriaListScreen}
        options={{ title: 'Categorias' }}
      />
      <Stack.Screen
        name="CategoriaForm"
        component={CategoriaFormScreen}
        options={{ title: 'Categoria' }}
      />
      <Stack.Screen
        name="MovimentacaoList"
        component={MovimentacaoListScreen}
        options={{ title: 'Movimentações' }}
      />
      <Stack.Screen
        name="EstoqueAlertas"
        component={EstoqueAlertasScreen}
        options={{ title: 'Alertas de Estoque' }}
      />
    </Stack.Navigator>
  );
}
