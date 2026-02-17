import React, { useState, useEffect } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { List, FAB, Searchbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { EmptyState } from '../../../../shared/components/feedback/EmptyState';
import { fornecedorRepository, Fornecedor } from '../../../../database/repositories/despesaRepository';
import { spacing } from '../../../../shared/theme';

type Nav = NativeStackNavigationProp<FinanceiroStackParamList, 'FornecedorList'>;

export function FornecedorListScreen() {
  const navigation = useNavigation<Nav>();
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [filtro, setFiltro] = useState('');

  const load = () => setFornecedores(fornecedorRepository.findAll(filtro || undefined));

  useEffect(() => { load(); }, [filtro]);

  return (
    <Screen padded={false}>
      <Searchbar placeholder="Buscar fornecedor..." value={filtro} onChangeText={setFiltro} style={styles.search} />
      <FlatList
        data={fornecedores}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, fornecedores.length === 0 && { flex: 1 }]}
        renderItem={({ item }) => (
          <List.Item
            title={item.nome}
            description={item.telefone ?? item.cnpj ?? ''}
            left={(props) => <List.Icon {...props} icon="truck" />}
            onPress={() => navigation.navigate('FornecedorDetail', { fornecedorId: item.id })}
          />
        )}
        ListEmptyComponent={<EmptyState icon="truck" title="Nenhum fornecedor" description="Toque no + para cadastrar" />}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('FornecedorForm', {})} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { margin: spacing.lg, marginBottom: 0 },
  list: { padding: spacing.lg, paddingBottom: 80 },
  fab: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
});
