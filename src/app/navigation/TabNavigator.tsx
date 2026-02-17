import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { TabParamList, RootStackParamList } from './types';
import { DashboardScreen } from '../../modules/dashboard';
import { EstoqueNavigator } from './EstoqueNavigator';
import { VendasNavigator } from './VendasNavigator';
import { FinanceiroNavigator } from './FinanceiroNavigator';
import { ClientesNavigator } from './ClientesNavigator';

const Tab = createBottomTabNavigator<TabParamList>();

function PerfilHeaderButton() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <IconButton
      icon="account-circle"
      iconColor={theme.colors.onSurface}
      size={28}
      onPress={() => navigation.navigate('Perfil')}
    />
  );
}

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
          headerShown: true,
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.onSurface,
          headerRight: () => <PerfilHeaderButton />,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="EstoqueTab"
        component={EstoqueNavigator}
        options={{
          title: 'Estoque',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="package-variant" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="VendasTab"
        component={VendasNavigator}
        options={{
          title: 'Vendas',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cart" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="FinanceiroTab"
        component={FinanceiroNavigator}
        options={{
          title: 'Financeiro',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="currency-usd" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ClientesTab"
        component={ClientesNavigator}
        options={{
          title: 'Clientes',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-group" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
