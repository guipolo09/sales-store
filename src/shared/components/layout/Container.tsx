import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useDeviceType } from '../../hooks/useDeviceType';
import { spacing } from '../../theme';

interface ContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Container({ children, style }: ContainerProps) {
  const deviceType = useDeviceType();

  return (
    <View
      style={[
        styles.container,
        deviceType === 'tablet' && styles.tabletContainer,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  tabletContainer: {
    paddingHorizontal: spacing.xxl,
    maxWidth: 960,
    alignSelf: 'center',
    width: '100%',
  },
});
