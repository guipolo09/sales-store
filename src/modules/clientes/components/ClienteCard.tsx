import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { Cliente } from '../../../database/repositories/clienteRepository';
import { formatPhone } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

interface ClienteCardProps {
  cliente: Cliente;
  onPress: (id: number) => void;
}

export const ClienteCard = memo(function ClienteCard({ cliente, onPress }: ClienteCardProps) {
  const theme = useTheme();

  return (
    <Card style={styles.card} onPress={() => onPress(cliente.id)}>
      <Card.Content style={styles.content}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.primaryContainer }]}>
          <Text style={{ color: theme.colors.onPrimaryContainer, fontSize: 18, fontWeight: '600' }}>
            {cliente.nome.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.info}>
          <Text variant="titleSmall" numberOfLines={1}>{cliente.nome}</Text>
          {cliente.telefone && (
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {formatPhone(cliente.telefone)}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
});
