import React, { useState, useEffect } from 'react';
import { StyleSheet, FlatList, View } from 'react-native';
import { Card, Text, Button, List, useTheme } from 'react-native-paper';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { fornecedorRepository, Fornecedor, despesaRepository, Despesa } from '../../../../database/repositories/despesaRepository';
import { formatCurrency, formatDate, formatPhone } from '../../../../shared/utils/formatters';
import { spacing } from '../../../../shared/theme';

type Route = RouteProp<FinanceiroStackParamList, 'FornecedorDetail'>;
type Nav = NativeStackNavigationProp<FinanceiroStackParamList, 'FornecedorDetail'>;

export function FornecedorDetailScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const { fornecedorId } = route.params;

  const [fornecedor, setFornecedor] = useState<Fornecedor | null>(null);
  const [despesas, setDespesas] = useState<Despesa[]>([]);

  useEffect(() => {
    setFornecedor(fornecedorRepository.findById(fornecedorId));
    setDespesas(despesaRepository.findAll({ fornecedorId }));
  }, [fornecedorId]);

  if (!fornecedor) return null;

  return (
    <Screen>
      <FlatList
        data={despesas}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View>
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="headlineSmall">{fornecedor.nome}</Text>
                {fornecedor.telefone && <Text variant="bodyMedium">{formatPhone(fornecedor.telefone)}</Text>}
                {fornecedor.email && <Text variant="bodySmall">{fornecedor.email}</Text>}
                {fornecedor.cnpj && <Text variant="bodySmall">CNPJ: {fornecedor.cnpj}</Text>}
              </Card.Content>
            </Card>
            <Button mode="contained-tonal" icon="pencil" onPress={() => navigation.navigate('FornecedorForm', { fornecedorId })} style={styles.editBtn}>
              Editar
            </Button>
            <Text variant="titleSmall" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>Despesas</Text>
          </View>
        }
        renderItem={({ item }) => (
          <List.Item
            title={item.descricao}
            description={`${formatDate(item.data_vencimento)} - ${item.status}`}
            right={() => <Text variant="titleSmall">{formatCurrency(item.valor)}</Text>}
          />
        )}
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  editBtn: { minHeight: 48, justifyContent: 'center' },
  list: { paddingBottom: spacing.xxxl },
});
