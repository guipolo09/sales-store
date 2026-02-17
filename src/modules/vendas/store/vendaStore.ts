import { create } from 'zustand';
import { Venda, vendaRepository } from '../../../database/repositories/vendaRepository';

interface VendaStoreState {
  vendas: Venda[];
  loading: boolean;
  loadVendas: (filtros?: { dataInicio?: string; dataFim?: string }) => void;
}

export const useVendaStore = create<VendaStoreState>((set) => ({
  vendas: [],
  loading: false,

  loadVendas: (filtros) => {
    set({ loading: true });
    const vendas = vendaRepository.findAll(filtros);
    set({ vendas, loading: false });
  },
}));
