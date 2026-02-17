import { useCallback, useEffect } from 'react';
import { useClienteStore } from '../store/clienteStore';
import { clienteRepository, CreateClienteDTO, UpdateClienteDTO } from '../../../database/repositories/clienteRepository';

export function useClientes() {
  const store = useClienteStore();

  useEffect(() => {
    store.loadClientes();
  }, []);

  const criarCliente = useCallback((data: CreateClienteDTO) => {
    const id = clienteRepository.create(data);
    store.loadClientes();
    return id;
  }, []);

  const atualizarCliente = useCallback((id: number, data: UpdateClienteDTO) => {
    clienteRepository.update(id, data);
    store.loadClientes();
  }, []);

  const desativarCliente = useCallback((id: number) => {
    clienteRepository.desativar(id);
    store.loadClientes();
  }, []);

  return {
    clientes: store.clientes,
    filtro: store.filtro,
    filtroSegmento: store.filtroSegmento,
    loading: store.loading,
    setFiltro: store.setFiltro,
    setFiltroSegmento: store.setFiltroSegmento,
    criarCliente,
    atualizarCliente,
    desativarCliente,
    refresh: store.loadClientes,
  };
}
