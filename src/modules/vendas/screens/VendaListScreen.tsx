import React, { useEffect, useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { FAB } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { VendasStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { VendaCard } from '../components/VendaCard';
import { useVendaStore } from '../store/vendaStore';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<VendasStackParamList, 'VendaList'>;

export function VendaListScreen() {
  const navigation = useNavigation<Nav>();
  const { vendas, loading, loadVendas } = useVendaStore();

  useEffect(() => { loadVendas(); }, []);

  const handlePress = useCallback((id: number) => {
    navigation.navigate('VendaDetail', { vendaId: id });
  }, [navigation]);

  return (
    <Screen padded={false}>
      <FlatList
        data={vendas}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, vendas.length === 0 && { flex: 1 }]}
        onRefresh={loadVendas}
        refreshing={loading}
        renderItem={({ item }) => <VendaCard venda={item} onPress={handlePress} />}
        ListEmptyComponent={<EmptyState icon="cart-outline" title="Nenhuma venda" description="Toque no + para iniciar uma venda" />}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('NovaVenda')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: 80 },
  fab: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
});
