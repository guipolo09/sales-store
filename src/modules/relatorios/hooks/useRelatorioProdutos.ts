import { useState, useCallback } from 'react';
import { getDatabaseSync } from '../../../database/connection';
import { getCurrentMonthRange } from '../../../shared/utils/dateHelpers';

export interface ProdutoRanking {
  id: number;
  nome: string;
  quantidade: number;
  total: number;
  lucro: number;
}

export function useRelatorioProdutos() {
  const [data, setData] = useState<ProdutoRanking[]>([]);
  const [loading, setLoading] = useState(false);
  const range = getCurrentMonthRange();
  const [periodo, setPeriodo] = useState({ inicio: range.start, fim: range.end });

  const carregar = useCallback((inicio?: string, fim?: string) => {
    const i = inicio ?? periodo.inicio;
    const f = fim ?? periodo.fim;
    setLoading(true);
    try {
      const db = getDatabaseSync();
      const result = db.getAllSync<ProdutoRanking>(
        `SELECT
          p.id, p.nome,
          SUM(iv.quantidade) as quantidade,
          SUM(iv.subtotal) as total,
          SUM(iv.subtotal) - SUM(iv.quantidade * p.preco_custo) as lucro
         FROM itens_venda iv
         JOIN produtos p ON p.id = iv.produto_id
         JOIN vendas v ON v.id = iv.venda_id
         WHERE v.status = 'concluida' AND date(v.created_at) BETWEEN date(?) AND date(?)
         GROUP BY iv.produto_id
         ORDER BY quantidade DESC
         LIMIT 10`,
        [i, f]
      );
      setData(result);
    } catch (error) {
      console.error('Erro relatorio produtos:', error);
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
