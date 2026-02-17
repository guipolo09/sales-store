import React, { useCallback } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { Card, Text, useTheme, List, Divider, Avatar } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { Screen } from '../../../shared/components/layout/Screen';
import { Loading } from '../../../shared/components/feedback/Loading';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { useRelatorioClientes } from '../hooks/useRelatorioClientes';
import { RelatorioPeriodoSelector } from '../components/RelatorioPeriodoSelector';
import { formatCurrency } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

export function RelatorioClientesScreen() {
  const theme = useTheme();
  const { data, loading, periodo, carregar, mudarPeriodo } = useRelatorioClientes();

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <RelatorioPeriodoSelector periodo={periodo} onMudar={mudarPeriodo} />

        {loading ? <Loading /> : data.length === 0 ? (
          <EmptyState icon="account-star" title="Sem dados" description="Nenhum cliente com compras no periodo" />
        ) : (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.title}>Top 10 Clientes</Text>
              {data.map((c, i) => (
                <React.Fragment key={c.id}>
                  <List.Item
                    title={c.nome}
                    description={`${c.total_compras} compras | Ticket medio: ${formatCurrency(c.ticket_medio)}`}
                    left={() => (
                      <Avatar.Text
                        size={40}
                        label={c.nome.charAt(0).toUpperCase()}
                        style={{ alignSelf: 'center', backgroundColor: theme.colors.primaryContainer }}
                        labelStyle={{ color: theme.colors.onPrimaryContainer }}
                      />
                    )}
                    right={() => (
                      <View style={{ alignSelf: 'center', alignItems: 'flex-end' }}>
                        <Text variant="bodyMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                          {formatCurrency(c.total_gasto)}
                        </Text>
                        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>#{i + 1}</Text>
                      </View>
                    )}
                  />
                  {i < data.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </Card.Content>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xxxl },
  card: { marginHorizontal: spacing.lg },
  title: { marginBottom: spacing.sm, fontWeight: 'bold' },
});
