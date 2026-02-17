import { useCallback } from 'react';
import { useEstoqueStore } from '../store/estoqueStore';
import { categoriaRepository, CreateCategoriaDTO } from '../../../database/repositories/categoriaRepository';

export function useCategorias() {
  const { categorias, loadCategorias } = useEstoqueStore();

  const criarCategoria = useCallback((data: CreateCategoriaDTO) => {
    const id = categoriaRepository.create(data);
    loadCategorias();
    return id;
  }, [loadCategorias]);

  const atualizarCategoria = useCallback((id: number, data: Partial<CreateCategoriaDTO>) => {
    categoriaRepository.update(id, data);
    loadCategorias();
  }, [loadCategorias]);

  const excluirCategoria = useCallback((id: number) => {
    categoriaRepository.delete(id);
    loadCategorias();
  }, [loadCategorias]);

  return { categorias, criarCategoria, atualizarCategoria, excluirCategoria, refresh: loadCategorias };
}
