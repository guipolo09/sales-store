import { create } from 'zustand';
import { Cliente, clienteRepository } from '../../../database/repositories/clienteRepository';
import { CONFIG } from '../../../shared/constants/config';
import { FiltroCliente } from '../types/cliente.types';

interface ClienteStoreState {
  clientes: Cliente[];
  filtro: string;
  filtroSegmento: FiltroCliente;
  loading: boolean;
  loadClientes: () => void;
  setFiltro: (filtro: string) => void;
  setFiltroSegmento: (filtro: FiltroCliente) => void;
}

export const useClienteStore = create<ClienteStoreState>((set, get) => ({
  clientes: [],
  filtro: '',
  filtroSegmento: 'todos',
  loading: false,

  loadClientes: () => {
    set({ loading: true });
    const { filtro, filtroSegmento } = get();
    let clientes: Cliente[];

    switch (filtroSegmento) {
      case 'inativos':
        clientes = clienteRepository.findInativos(CONFIG.DIAS_CLIENTE_INATIVO);
        break;
      case 'devedores':
        clientes = clienteRepository.findDevedores();
        break;
      case 'aniversariantes':
        clientes = clienteRepository.findAniversariantes(new Date().getMonth() + 1);
        break;
      default:
        clientes = clienteRepository.findAll(filtro || undefined);
        break;
    }

    if (filtro && filtroSegmento !== 'todos') {
      const f = filtro.toLowerCase();
      clientes = clientes.filter(
        (c) => c.nome.toLowerCase().includes(f) || c.telefone?.includes(f)
      );
    }

    set({ clientes, loading: false });
  },

  setFiltro: (filtro: string) => {
    set({ filtro });
    get().loadClientes();
  },

  setFiltroSegmento: (filtroSegmento: FiltroCliente) => {
    set({ filtroSegmento });
    get().loadClientes();
  },
}));
