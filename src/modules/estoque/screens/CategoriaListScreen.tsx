import React, { useState, useEffect } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { List, FAB, Dialog, Portal, TextInput, Button, IconButton, useTheme } from 'react-native-paper';
import { Screen } from '../../../shared/components/layout/Screen';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { ConfirmDialog } from '../../../shared/components/feedback/ConfirmDialog';
import { useCategorias } from '../hooks/useCategorias';
import { Categoria } from '../../../database/repositories/categoriaRepository';
import { spacing } from '../../../shared/theme';

export function CategoriaListScreen() {
  const { categorias, criarCategoria, atualizarCategoria, excluirCategoria, refresh } = useCategorias();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => { refresh(); }, []);

  const openCreate = () => { setEditId(null); setNome(''); setShowForm(true); };
  const openEdit = (cat: Categoria) => { setEditId(cat.id); setNome(cat.nome); setShowForm(true); };

  const handleSave = () => {
    if (!nome.trim()) return;
    if (editId) {
      atualizarCategoria(editId, { nome: nome.trim() });
    } else {
      criarCategoria({ nome: nome.trim() });
    }
    setShowForm(false);
  };

  const handleDelete = () => {
    if (deleteId) excluirCategoria(deleteId);
    setDeleteId(null);
  };

  return (
    <Screen padded={false}>
      <FlatList
        data={categorias}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, categorias.length === 0 && { flex: 1 }]}
        renderItem={({ item }) => (
          <List.Item
            title={item.nome}
            onPress={() => openEdit(item)}
            right={() => <IconButton icon="delete" onPress={() => setDeleteId(item.id)} />}
          />
        )}
        ListEmptyComponent={<EmptyState icon="tag-outline" title="Nenhuma categoria" description="Toque no + para criar" />}
      />
      <FAB icon="plus" style={styles.fab} onPress={openCreate} />

      <Portal>
        <Dialog visible={showForm} onDismiss={() => setShowForm(false)}>
          <Dialog.Title>{editId ? 'Editar categoria' : 'Nova categoria'}</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Nome" value={nome} onChangeText={setNome} mode="outlined" />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowForm(false)}>Cancelar</Button>
            <Button onPress={handleSave}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <ConfirmDialog
        visible={!!deleteId}
        title="Excluir categoria"
        message="Produtos desta categoria ficarao sem categoria. Deseja continuar?"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: 80 },
  fab: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
});
