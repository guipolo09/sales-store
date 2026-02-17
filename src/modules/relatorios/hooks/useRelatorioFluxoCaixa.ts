import { useState, useCallback } from 'react';
import { getDatabaseSync } from '../../../database/connection';
import { getCurrentMonthRange } from '../../../shared/utils/dateHelpers';

export interface FluxoDiario {
  data: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

export interface FluxoCaixaData {
  fluxoDiario: FluxoDiario[];
  totalEntradas: number;
  totalSaidas: number;
  saldoPeriodo: number;
}

export function useRelatorioFluxoCaixa() {
  const [data, setData] = useState<FluxoCaixaData | null>(null);
  const [loading, setLoading] = useState(false);
  const range = getCurrentMonthRange();
  const [periodo, setPeriodo] = useState({ inicio: range.start, fim: range.end });

  const carregar = useCallback((inicio?: string, fim?: string) => {
    const i = inicio ?? periodo.inicio;
    const f = fim ?? periodo.fim;
    setLoading(true);
    try {
      const db = getDatabaseSync();

      const entradas = db.getAllSync<{ data: string; total: number }>(
        `SELECT date(created_at) as data, SUM(total) as total
         FROM vendas
         WHERE status = 'concluida' AND forma_pagamento != 'fiado' AND date(created_at) BETWEEN date(?) AND date(?)
         GROUP BY date(created_at)
         UNION ALL
         SELECT date(pr.data_pagamento) as data, SUM(pr.valor) as total
         FROM pagamentos_recebidos pr
         WHERE date(pr.data_pagamento) BETWEEN date(?) AND date(?)
         GROUP BY date(pr.data_pagamento)`,
        [i, f, i, f]
      );

      const saidas = db.getAllSync<{ data: string; total: number }>(
        `SELECT date(data_pagamento) as data, SUM(valor) as total
         FROM despesas
         WHERE status = 'pago' AND date(data_pagamento) BETWEEN date(?) AND date(?)
         GROUP BY date(data_pagamento)`,
        [i, f]
      );

      const mapaEntradas = new Map<string, number>();
      const mapaSaidas = new Map<string, number>();
      const todasDatas = new Set<string>();

      for (const e of entradas) {
        mapaEntradas.set(e.data, (mapaEntradas.get(e.data) ?? 0) + e.total);
        todasDatas.add(e.data);
      }
      for (const s of saidas) {
        mapaSaidas.set(s.data, (mapaSaidas.get(s.data) ?? 0) + s.total);
        todasDatas.add(s.data);
      }

      const fluxoDiario: FluxoDiario[] = Array.from(todasDatas).sort().map((data) => {
        const ent = mapaEntradas.get(data) ?? 0;
        const sai = mapaSaidas.get(data) ?? 0;
        return { data, entradas: ent, saidas: sai, saldo: ent - sai };
      });

      const totalEntradas = fluxoDiario.reduce((s, d) => s + d.entradas, 0);
      const totalSaidas = fluxoDiario.reduce((s, d) => s + d.saidas, 0);

      setData({
        fluxoDiario,
        totalEntradas,
        totalSaidas,
        saldoPeriodo: totalEntradas - totalSaidas,
      });
    } catch (error) {
      console.error('Erro relatorio fluxo caixa:', error);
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
