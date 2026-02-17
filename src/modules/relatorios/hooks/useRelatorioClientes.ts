import { useState, useCallback } from 'react';
import { getDatabaseSync } from '../../../database/connection';
import { getCurrentMonthRange } from '../../../shared/utils/dateHelpers';

export interface ClienteRanking {
  id: number;
  nome: string;
  total_compras: number;
  total_gasto: number;
  ticket_medio: number;
}

export function useRelatorioClientes() {
  const [data, setData] = useState<ClienteRanking[]>([]);
  const [loading, setLoading] = useState(false);
  const range = getCurrentMonthRange();
  const [periodo, setPeriodo] = useState({ inicio: range.start, fim: range.end });

  const carregar = useCallback((inicio?: string, fim?: string) => {
    const i = inicio ?? periodo.inicio;
    const f = fim ?? periodo.fim;
    setLoading(true);
    try {
      const db = getDatabaseSync();
      const result = db.getAllSync<ClienteRanking>(
        `SELECT
          c.id, c.nome,
          COUNT(v.id) as total_compras,
          COALESCE(SUM(v.total), 0) as total_gasto,
          COALESCE(AVG(v.total), 0) as ticket_medio
         FROM clientes c
         INNER JOIN vendas v ON v.cliente_id = c.id
         WHERE v.status = 'concluida' AND date(v.created_at) BETWEEN date(?) AND date(?)
         GROUP BY c.id
         ORDER BY total_gasto DESC
         LIMIT 10`,
        [i, f]
      );
      setData(result);
    } catch (error) {
      console.error('Erro relatorio clientes:', error);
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
