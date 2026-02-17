import { useState, useCallback } from 'react';
import { getDatabaseSync } from '../../../database/connection';
import { produtoRepository } from '../../../database/repositories/produtoRepository';
import { cobrancaRepository } from '../../../database/repositories/cobrancaRepository';
import { despesaRepository } from '../../../database/repositories/despesaRepository';
import { getMonthRange, getCurrentMonthRange, today, addDays } from '../../../shared/utils/dateHelpers';

export interface DashboardData {
  vendasHoje: { total: number; quantidade: number };
  vendasPeriodo: { total: number; quantidade: number; lucro: number };
  estoqueBaixo: number;
  cobrancasPendentes: { quantidade: number; valorTotal: number; vencidas: number; valorVencido: number };
  despesasPendentes: { pendentes: number; valorPendente: number; vencidas: number; valorVencido: number };
  proximasVencer: number;
  clientesAtivos: number;
  topProdutos: Array<{ nome: string; quantidade: number; total: number }>;
}

export type Periodo = 'hoje' | 'semana' | 'mes' | 'mes_passado';

function getPeriodoDatas(periodo: Periodo): { inicio: string; fim: string } {
  const h = today();
  switch (periodo) {
    case 'hoje':
      return { inicio: h, fim: h };
    case 'semana': {
      const d = new Date();
      const dayOfWeek = d.getDay();
      const inicio = addDays(h, -dayOfWeek);
      return { inicio, fim: h };
    }
    case 'mes': {
      const r = getCurrentMonthRange();
      return { inicio: r.start, fim: r.end };
    }
    case 'mes_passado': {
      const d = new Date();
      const ano = d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear();
      const mes = d.getMonth() === 0 ? 12 : d.getMonth();
      const r = getMonthRange(ano, mes);
      return { inicio: r.start, fim: r.end };
    }
  }
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [periodo, setPeriodo] = useState<Periodo>('hoje');

  const carregar = useCallback((p?: Periodo) => {
    const periodoAtual = p ?? periodo;
    setLoading(true);
    try {
      const db = getDatabaseSync();
      const { inicio, fim } = getPeriodoDatas(periodoAtual);

      const vendasHoje = db.getFirstSync<{ total: number; quantidade: number }>(
        `SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as quantidade
         FROM vendas WHERE status = 'concluida' AND date(created_at) = date('now','localtime')`
      ) ?? { total: 0, quantidade: 0 };

      const vendasPeriodo = db.getFirstSync<{ total: number; quantidade: number; lucro: number }>(
        `SELECT
          COALESCE(SUM(v.total), 0) as total,
          COUNT(v.id) as quantidade,
          COALESCE(SUM(v.total) - SUM((SELECT COALESCE(SUM(iv.quantidade * p.preco_custo), 0) FROM itens_venda iv JOIN produtos p ON p.id = iv.produto_id WHERE iv.venda_id = v.id)), 0) as lucro
         FROM vendas v
         WHERE v.status = 'concluida' AND date(v.created_at) BETWEEN date(?) AND date(?)`,
        [inicio, fim]
      ) ?? { total: 0, quantidade: 0, lucro: 0 };

      const estoqueBaixo = produtoRepository.findComEstoqueBaixo().length;

      const cobrancasPendentes = cobrancaRepository.getResumoPendentes();
      const despesasPendentes = despesaRepository.getResumoPendentes();

      const proximasVencer = despesaRepository.findProximasVencer(7).length;

      const clientesAtivos = db.getFirstSync<{ total: number }>(
        "SELECT COUNT(*) as total FROM clientes WHERE ativo = 1"
      )?.total ?? 0;

      const topProdutos = db.getAllSync<{ nome: string; quantidade: number; total: number }>(
        `SELECT p.nome, SUM(iv.quantidade) as quantidade, SUM(iv.subtotal) as total
         FROM itens_venda iv
         JOIN produtos p ON p.id = iv.produto_id
         JOIN vendas v ON v.id = iv.venda_id
         WHERE v.status = 'concluida' AND date(v.created_at) BETWEEN date(?) AND date(?)
         GROUP BY iv.produto_id
         ORDER BY quantidade DESC
         LIMIT 5`,
        [inicio, fim]
      );

      setData({
        vendasHoje,
        vendasPeriodo,
        estoqueBaixo,
        cobrancasPendentes,
        despesasPendentes,
        proximasVencer,
        clientesAtivos,
        topProdutos,
      });
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  }, [periodo]);

  const mudarPeriodo = useCallback((p: Periodo) => {
    setPeriodo(p);
    carregar(p);
  }, [carregar]);

  return { data, loading, periodo, carregar, mudarPeriodo };
}
