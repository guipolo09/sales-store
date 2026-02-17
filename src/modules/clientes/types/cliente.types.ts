export type { Cliente, ClienteResumo, CreateClienteDTO, UpdateClienteDTO } from '../../../database/repositories/clienteRepository';
export type SegmentoCliente = 'frequente' | 'inativo' | 'devedor' | 'regular';
export type FiltroCliente = 'todos' | 'frequentes' | 'inativos' | 'devedores' | 'aniversariantes';
