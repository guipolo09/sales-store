import { create } from 'zustand';
import { Cobranca, StatusCobranca, cobrancaRepository } from '../../../../database/repositories/cobrancaRepository';

interface CobrancaStoreState {
  cobrancas: Cobranca[];
  filtroStatus: StatusCobranca | 'todas';
  loading: boolean;
  loadCobrancas: () => void;
  setFiltroStatus: (status: StatusCobranca | 'todas') => void;
}

export const useCobrancaStore = create<CobrancaStoreState>((set, get) => ({
  cobrancas: [],
  filtroStatus: 'todas',
  loading: false,

  loadCobrancas: () => {
    set({ loading: true });
    cobrancaRepository.atualizarStatusVencidos();
    const { filtroStatus } = get();
    const filtros = filtroStatus === 'todas' ? undefined : { status: filtroStatus };
    const cobrancas = cobrancaRepository.findAll(filtros);
    set({ cobrancas, loading: false });
  },

  setFiltroStatus: (filtroStatus) => {
    set({ filtroStatus });
    get().loadCobrancas();
  },
}));
