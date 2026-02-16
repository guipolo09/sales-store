export const migration_002 = {
  version: 2,
  name: 'add_indexes',
  sql: `
    CREATE INDEX IF NOT EXISTS idx_produtos_ativo ON produtos(ativo);
    CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos(categoria_id);
    CREATE INDEX IF NOT EXISTS idx_produtos_codigo ON produtos(codigo_barras);
    CREATE INDEX IF NOT EXISTS idx_clientes_telefone ON clientes(telefone);
    CREATE INDEX IF NOT EXISTS idx_clientes_ativo ON clientes(ativo);
    CREATE INDEX IF NOT EXISTS idx_vendas_cliente ON vendas(cliente_id);
    CREATE INDEX IF NOT EXISTS idx_vendas_data ON vendas(created_at);
    CREATE INDEX IF NOT EXISTS idx_vendas_status ON vendas(status);
    CREATE INDEX IF NOT EXISTS idx_itens_venda_venda ON itens_venda(venda_id);
    CREATE INDEX IF NOT EXISTS idx_itens_venda_produto ON itens_venda(produto_id);
    CREATE INDEX IF NOT EXISTS idx_cobrancas_status ON cobrancas(status);
    CREATE INDEX IF NOT EXISTS idx_cobrancas_vencimento ON cobrancas(data_vencimento);
    CREATE INDEX IF NOT EXISTS idx_cobrancas_cliente ON cobrancas(cliente_id);
    CREATE INDEX IF NOT EXISTS idx_cobrancas_venda ON cobrancas(venda_id);
    CREATE INDEX IF NOT EXISTS idx_despesas_status ON despesas(status);
    CREATE INDEX IF NOT EXISTS idx_despesas_vencimento ON despesas(data_vencimento);
    CREATE INDEX IF NOT EXISTS idx_despesas_categoria ON despesas(categoria_id);
    CREATE INDEX IF NOT EXISTS idx_despesas_fornecedor ON despesas(fornecedor_id);
    CREATE INDEX IF NOT EXISTS idx_movimentacoes_produto ON movimentacoes_estoque(produto_id);
    CREATE INDEX IF NOT EXISTS idx_pagamentos_cobranca ON pagamentos_recebidos(cobranca_id);
  `,
};
