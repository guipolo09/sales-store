import { create } from 'zustand';
import { Despesa, StatusDespesa, despesaRepository } from '../../../../database/repositories/despesaRepository';

interface ContasPagarState {
  despesas: Despesa[];
  filtroStatus: StatusDespesa | 'todas';
  loading: boolean;
  loadDespesas: () => void;
  setFiltroStatus: (status: StatusDespesa | 'todas') => void;
}

export const useContasPagarStore = create<ContasPagarState>((set, get) => ({
  despesas: [],
  filtroStatus: 'todas',
  loading: false,

  loadDespesas: () => {
    set({ loading: true });
    despesaRepository.atualizarStatusVencidos();
    const { filtroStatus } = get();
    const filtros = filtroStatus === 'todas' ? undefined : { status: filtroStatus };
    const despesas = despesaRepository.findAll(filtros);
    set({ despesas, loading: false });
  },

  setFiltroStatus: (filtroStatus) => {
    set({ filtroStatus });
    get().loadDespesas();
  },
}));
