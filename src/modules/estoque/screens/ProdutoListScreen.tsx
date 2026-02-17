import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Searchbar, FAB, Chip, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EstoqueStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { ProdutoCard } from '../components/ProdutoCard';
import { useProdutos } from '../hooks/useProdutos';
import { useEstoqueStore } from '../store/estoqueStore';
import { useDeviceType } from '../../../shared/hooks/useDeviceType';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<EstoqueStackParamList, 'ProdutoList'>;

export function ProdutoListScreen() {
  const navigation = useNavigation<Nav>();
  const { produtos, filtro, loading, setFiltro, setCategoriaFiltro, refresh } = useProdutos();
  const { categorias, categoriaFiltro } = useEstoqueStore();
  const deviceType = useDeviceType();

  const handlePress = useCallback((id: number) => {
    navigation.navigate('ProdutoDetail', { produtoId: id });
  }, [navigation]);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Searchbar
          placeholder="Buscar produto..."
          value={filtro}
          onChangeText={setFiltro}
          style={styles.searchbar}
        />
        <FlatList
          horizontal
          data={[{ id: null, nome: 'Todos' }, ...categorias]}
          keyExtractor={(item) => String(item.id)}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => (
            <Chip
              selected={categoriaFiltro === item.id}
              onPress={() => setCategoriaFiltro(item.id)}
              style={styles.chip}
            >
              {item.nome}
            </Chip>
          )}
        />
      </View>
      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.id)}
        numColumns={deviceType === 'tablet' ? 2 : 1}
        key={deviceType}
        contentContainerStyle={[styles.list, produtos.length === 0 && styles.emptyList]}
        columnWrapperStyle={deviceType === 'tablet' ? styles.columnWrapper : undefined}
        onRefresh={refresh}
        refreshing={loading}
        renderItem={({ item }) => (
          <View style={deviceType === 'tablet' ? styles.tabletItem : undefined}>
            <ProdutoCard produto={item} onPress={handlePress} />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState icon="package-variant" title="Nenhum produto cadastrado" description="Toque no + para adicionar" />
        }
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('ProdutoForm', {})}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  searchbar: {
    marginBottom: spacing.sm,
  },
  chips: {
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  chip: {
    marginRight: 4,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: 80,
  },
  emptyList: {
    flex: 1,
  },
  columnWrapper: {
    gap: spacing.sm,
  },
  tabletItem: {
    flex: 0.5,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
  },
});
