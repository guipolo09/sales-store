import { useState, useEffect, useCallback } from 'react';
import { clienteRepository, ClienteResumo } from '../../../database/repositories/clienteRepository';
import { vendaRepository, Venda } from '../../../database/repositories/vendaRepository';
import { SegmentoCliente } from '../types/cliente.types';
import { CONFIG } from '../../../shared/constants/config';

function calcularSegmento(resumo: ClienteResumo): SegmentoCliente {
  if (resumo.saldo_devedor > 0) return 'devedor';
  if (!resumo.ultima_compra) return 'regular';

  const hoje = new Date();
  const ultimaCompra = new Date(resumo.ultima_compra);
  const dias = Math.floor((hoje.getTime() - ultimaCompra.getTime()) / (1000 * 60 * 60 * 24));

  if (dias > CONFIG.DIAS_CLIENTE_INATIVO) return 'inativo';
  if (resumo.total_compras >= CONFIG.COMPRAS_CLIENTE_FREQUENTE && dias <= CONFIG.DIAS_CLIENTE_FREQUENTE) return 'frequente';
  return 'regular';
}

export function useClienteDetail(clienteId: number) {
  const [resumo, setResumo] = useState<ClienteResumo | null>(null);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [segmento, setSegmento] = useState<SegmentoCliente>('regular');

  const load = useCallback(() => {
    const r = clienteRepository.getResumo(clienteId);
    setResumo(r);
    if (r) setSegmento(calcularSegmento(r));
    setVendas(vendaRepository.findByCliente(clienteId));
  }, [clienteId]);

  useEffect(() => { load(); }, [load]);

  return { resumo, vendas, segmento, refresh: load };
}
