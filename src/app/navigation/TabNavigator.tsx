import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { TabParamList } from './types';
import { DashboardScreen } from './PlaceholderScreens';
import { EstoqueNavigator } from './EstoqueNavigator';
import { VendasNavigator } from './VendasNavigator';
import { FinanceiroNavigator } from './FinanceiroNavigator';
import { ClientesNavigator } from './ClientesNavigator';

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outlineVariant,
        },
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Icon name="view-dashboard" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="EstoqueTab"
        component={EstoqueNavigator}
        options={{
          title: 'Estoque',
          tabBarIcon: ({ color, size }) => (
            <Icon name="package-variant" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="VendasTab"
        component={VendasNavigator}
        options={{
          title: 'Vendas',
          tabBarIcon: ({ color, size }) => (
            <Icon name="cart" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="FinanceiroTab"
        component={FinanceiroNavigator}
        options={{
          title: 'Financeiro',
          tabBarIcon: ({ color, size }) => (
            <Icon name="currency-usd" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ClientesTab"
        component={ClientesNavigator}
        options={{
          title: 'Clientes',
          tabBarIcon: ({ color, size }) => (
            <Icon name="account-group" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
