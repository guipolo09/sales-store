import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme, Icon } from 'react-native-paper';
import { spacing } from '../../../shared/theme';

interface Props {
  title: string;
  icon: string;
  value: string;
  subtitle?: string;
  color?: string;
  onPress?: () => void;
}

export const ResumoCard = memo(function ResumoCard({ title, icon, value, subtitle, color, onPress }: Props) {
  const theme = useTheme();
  const iconColor = color ?? theme.colors.primary;

  return (
    <Card style={styles.card} onPress={onPress} accessibilityLabel={`${title}: ${value}`}>
      <Card.Content style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
          <Icon source={icon} size={24} color={iconColor} />
        </View>
        <View style={styles.textContainer}>
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>{title}</Text>
          <Text variant="titleLarge" style={{ color: iconColor, fontWeight: 'bold' }}>{value}</Text>
          {subtitle ? <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{subtitle}</Text> : null}
        </View>
      </Card.Content>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 150 },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconContainer: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  textContainer: { flex: 1 },
});
