import { create } from 'zustand';
import { Produto } from '../../../database/repositories/produtoRepository';
import { Categoria } from '../../../database/repositories/categoriaRepository';
import { produtoRepository } from '../../../database/repositories/produtoRepository';
import { categoriaRepository } from '../../../database/repositories/categoriaRepository';

interface EstoqueState {
  produtos: Produto[];
  categorias: Categoria[];
  filtro: string;
  categoriaFiltro: number | null;
  loading: boolean;
  loadProdutos: () => void;
  loadCategorias: () => void;
  setFiltro: (filtro: string) => void;
  setCategoriaFiltro: (id: number | null) => void;
}

export const useEstoqueStore = create<EstoqueState>((set, get) => ({
  produtos: [],
  categorias: [],
  filtro: '',
  categoriaFiltro: null,
  loading: false,

  loadProdutos: () => {
    set({ loading: true });
    const { filtro, categoriaFiltro } = get();
    const produtos = produtoRepository.findAll(filtro || undefined, categoriaFiltro);
    set({ produtos, loading: false });
  },

  loadCategorias: () => {
    const categorias = categoriaRepository.findAll();
    set({ categorias });
  },

  setFiltro: (filtro: string) => {
    set({ filtro });
    get().loadProdutos();
  },

  setCategoriaFiltro: (id: number | null) => {
    set({ categoriaFiltro: id });
    get().loadProdutos();
  },
}));
