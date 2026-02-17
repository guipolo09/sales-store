import { useState, useCallback } from 'react';
import { getDatabaseSync } from '../../../database/connection';
import { getCurrentMonthRange } from '../../../shared/utils/dateHelpers';

export interface VendaDiaria {
  data: string;
  total: number;
  quantidade: number;
  lucro: number;
}

export interface RelatorioVendasData {
  vendasDiarias: VendaDiaria[];
  totalVendas: number;
  totalLucro: number;
  quantidadeVendas: number;
  ticketMedio: number;
}

export function useRelatorioVendas() {
  const [data, setData] = useState<RelatorioVendasData | null>(null);
  const [loading, setLoading] = useState(false);
  const range = getCurrentMonthRange();
  const [periodo, setPeriodo] = useState({ inicio: range.start, fim: range.end });

  const carregar = useCallback((inicio?: string, fim?: string) => {
    const i = inicio ?? periodo.inicio;
    const f = fim ?? periodo.fim;
    setLoading(true);
    try {
      const db = getDatabaseSync();

      const vendasDiarias = db.getAllSync<VendaDiaria>(
        `SELECT
          date(v.created_at) as data,
          COALESCE(SUM(v.total), 0) as total,
          COUNT(v.id) as quantidade,
          COALESCE(SUM(v.total) - SUM((SELECT COALESCE(SUM(iv.quantidade * p.preco_custo), 0) FROM itens_venda iv JOIN produtos p ON p.id = iv.produto_id WHERE iv.venda_id = v.id)), 0) as lucro
         FROM vendas v
         WHERE v.status = 'concluida' AND date(v.created_at) BETWEEN date(?) AND date(?)
         GROUP BY date(v.created_at)
         ORDER BY data ASC`,
        [i, f]
      );

      const totais = db.getFirstSync<{ total: number; lucro: number; quantidade: number }>(
        `SELECT
          COALESCE(SUM(v.total), 0) as total,
          COUNT(v.id) as quantidade,
          COALESCE(SUM(v.total) - SUM((SELECT COALESCE(SUM(iv.quantidade * p.preco_custo), 0) FROM itens_venda iv JOIN produtos p ON p.id = iv.produto_id WHERE iv.venda_id = v.id)), 0) as lucro
         FROM vendas v
         WHERE v.status = 'concluida' AND date(v.created_at) BETWEEN date(?) AND date(?)`,
        [i, f]
      ) ?? { total: 0, lucro: 0, quantidade: 0 };

      setData({
        vendasDiarias,
        totalVendas: totais.total,
        totalLucro: totais.lucro,
        quantidadeVendas: totais.quantidade,
        ticketMedio: totais.quantidade > 0 ? totais.total / totais.quantidade : 0,
      });
    } catch (error) {
      console.error('Erro relatorio vendas:', error);
    } finally {
      setLoading(false);
    }
  }, [periodo]);

  const mudarPeriodo = useCallback((inicio: string, fim: string) => {
    setPeriodo({ inicio, fim });
    carregar(inicio, fim);
  }, [carregar]);

  return { data, loading, periodo, carregar, mudarPeriodo };
}
