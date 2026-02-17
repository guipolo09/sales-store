import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Searchbar, FAB, Chip, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ClientesStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { ClienteCard } from '../components/ClienteCard';
import { useClientes } from '../hooks/useClientes';
import { useDeviceType } from '../../../shared/hooks/useDeviceType';
import { FiltroCliente } from '../types/cliente.types';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<ClientesStackParamList, 'ClienteList'>;

const filtros: { key: FiltroCliente; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'frequentes', label: 'Frequentes' },
  { key: 'inativos', label: 'Inativos' },
  { key: 'devedores', label: 'Devedores' },
  { key: 'aniversariantes', label: 'Aniversariantes' },
];

export function ClienteListScreen() {
  const navigation = useNavigation<Nav>();
  const { clientes, filtro, filtroSegmento, loading, setFiltro, setFiltroSegmento, refresh } = useClientes();
  const deviceType = useDeviceType();

  const handlePress = useCallback((id: number) => {
    navigation.navigate('ClienteDetail', { clienteId: id });
  }, [navigation]);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Searchbar placeholder="Buscar cliente..." value={filtro} onChangeText={setFiltro} style={styles.searchbar} />
        <FlatList
          horizontal
          data={filtros}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => (
            <Chip selected={filtroSegmento === item.key} onPress={() => setFiltroSegmento(item.key)} style={styles.chip}>
              {item.label}
            </Chip>
          )}
        />
      </View>
      <FlatList
        data={clientes}
        keyExtractor={(item) => String(item.id)}
        numColumns={deviceType === 'tablet' ? 2 : 1}
        key={deviceType}
        contentContainerStyle={[styles.list, clientes.length === 0 && { flex: 1 }]}
        columnWrapperStyle={deviceType === 'tablet' ? { gap: spacing.sm } : undefined}
        onRefresh={refresh}
        refreshing={loading}
        renderItem={({ item }) => (
          <View style={deviceType === 'tablet' ? { flex: 0.5 } : undefined}>
            <ClienteCard cliente={item} onPress={handlePress} />
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="account-group" title="Nenhum cliente" description="Toque no + para cadastrar" />}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('ClienteForm', {})} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  searchbar: { marginBottom: spacing.sm },
  chips: { paddingBottom: spacing.sm, gap: spacing.sm },
  chip: { marginRight: 4 },
  list: { padding: spacing.lg, paddingBottom: 80 },
  fab: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
});
