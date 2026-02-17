import { useCallback, useEffect } from 'react';
import { useEstoqueStore } from '../store/estoqueStore';
import { produtoRepository, CreateProdutoDTO, UpdateProdutoDTO } from '../../../database/repositories/produtoRepository';
import { movimentacaoRepository } from '../../../database/repositories/movimentacaoRepository';
import { useDebounce } from '../../../shared/hooks/useDebounce';

export function useProdutos() {
  const { produtos, filtro, categoriaFiltro, loading, loadProdutos, loadCategorias, setFiltro, setCategoriaFiltro } = useEstoqueStore();
  const debouncedFiltro = useDebounce(filtro, 300);

  useEffect(() => {
    loadProdutos();
    loadCategorias();
  }, []);

  useEffect(() => {
    loadProdutos();
  }, [debouncedFiltro]);

  const criarProduto = useCallback((data: CreateProdutoDTO) => {
    const id = produtoRepository.create(data);
    if ((data.quantidade_estoque ?? 0) > 0) {
      movimentacaoRepository.registrarEntrada(id, data.quantidade_estoque!, 'compra');
    }
    loadProdutos();
    return id;
  }, [loadProdutos]);

  const atualizarProduto = useCallback((id: number, data: UpdateProdutoDTO) => {
    produtoRepository.update(id, data);
    loadProdutos();
  }, [loadProdutos]);

  const desativarProduto = useCallback((id: number) => {
    produtoRepository.desativar(id);
    loadProdutos();
  }, [loadProdutos]);

  return {
    produtos,
    filtro,
    categoriaFiltro,
    loading,
    setFiltro,
    setCategoriaFiltro,
    criarProduto,
    atualizarProduto,
    desativarProduto,
    refresh: loadProdutos,
  };
}
