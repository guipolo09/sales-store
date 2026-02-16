import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthStackParamList } from './types';
import { SetupPinScreen } from '../../modules/auth/screens/SetupPinScreen';
import { LoginScreen } from '../../modules/auth/screens/LoginScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

interface AuthNavigatorProps {
  initialRoute: keyof AuthStackParamList;
}

export function AuthNavigator({ initialRoute }: AuthNavigatorProps) {
  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="SetupPin" component={SetupPinScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}
