import { getDatabaseSync } from '../connection';

export interface Cliente {
  id: number;
  nome: string;
  telefone: string | null;
  email: string | null;
  endereco: string | null;
  data_nascimento: string | null;
  observacoes: string | null;
  foto_uri: string | null;
  ativo: number;
  created_at: string;
  updated_at: string;
}

export interface ClienteResumo extends Cliente {
  total_gasto: number;
  total_compras: number;
  ticket_medio: number;
  ultima_compra: string | null;
  saldo_devedor: number;
}

export interface CreateClienteDTO {
  nome: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  data_nascimento?: string;
  observacoes?: string;
  foto_uri?: string;
}

export type UpdateClienteDTO = Partial<CreateClienteDTO>;

export const clienteRepository = {
  findAll(filtro?: string): Cliente[] {
    const db = getDatabaseSync();
    let sql = 'SELECT * FROM clientes WHERE ativo = 1';
    const params: (string | number | null)[] = [];

    if (filtro) {
      sql += ' AND (nome LIKE ? OR telefone LIKE ?)';
      params.push(`%${filtro}%`, `%${filtro}%`);
    }
    sql += ' ORDER BY nome';
    return db.getAllSync<Cliente>(sql, params);
  },

  findById(id: number): Cliente | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Cliente>('SELECT * FROM clientes WHERE id = ?', [id]);
  },

  findByTelefone(telefone: string): Cliente | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Cliente>(
      'SELECT * FROM clientes WHERE telefone = ? AND ativo = 1',
      [telefone]
    );
  },

  findAniversariantes(mes: number): Cliente[] {
    const db = getDatabaseSync();
    const mesStr = String(mes).padStart(2, '0');
    return db.getAllSync<Cliente>(
      "SELECT * FROM clientes WHERE ativo = 1 AND substr(data_nascimento, 6, 2) = ? ORDER BY substr(data_nascimento, 9, 2)",
      [mesStr]
    );
  },

  findInativos(dias: number): Cliente[] {
    const db = getDatabaseSync();
    return db.getAllSync<Cliente>(
      `SELECT c.* FROM clientes c
       WHERE c.ativo = 1
       AND (
         c.id NOT IN (SELECT DISTINCT cliente_id FROM vendas WHERE cliente_id IS NOT NULL AND status = 'concluida')
         OR c.id IN (
           SELECT cliente_id FROM vendas
           WHERE cliente_id IS NOT NULL AND status = 'concluida'
           GROUP BY cliente_id
           HAVING MAX(created_at) < datetime('now', '-' || ? || ' days', 'localtime')
         )
       )
       ORDER BY c.nome`,
      [dias]
    );
  },

  findDevedores(): Cliente[] {
    const db = getDatabaseSync();
    return db.getAllSync<Cliente>(
      `SELECT DISTINCT c.* FROM clientes c
       INNER JOIN cobrancas cb ON cb.cliente_id = c.id
       WHERE c.ativo = 1 AND cb.status IN ('pendente', 'vencido')
       ORDER BY c.nome`
    );
  },

  getResumo(id: number): ClienteResumo | null {
    const db = getDatabaseSync();
    return db.getFirstSync<ClienteResumo>(
      `SELECT
        c.*,
        COALESCE((SELECT SUM(v.total) FROM vendas v WHERE v.cliente_id = c.id AND v.status = 'concluida'), 0) as total_gasto,
        COALESCE((SELECT COUNT(v.id) FROM vendas v WHERE v.cliente_id = c.id AND v.status = 'concluida'), 0) as total_compras,
        COALESCE((SELECT AVG(v.total) FROM vendas v WHERE v.cliente_id = c.id AND v.status = 'concluida'), 0) as ticket_medio,
        (SELECT MAX(v.created_at) FROM vendas v WHERE v.cliente_id = c.id AND v.status = 'concluida') as ultima_compra,
        COALESCE((SELECT SUM(cb.valor - cb.valor_pago) FROM cobrancas cb WHERE cb.cliente_id = c.id AND cb.status IN ('pendente','vencido')), 0) as saldo_devedor
       FROM clientes c
       WHERE c.id = ?`,
      [id]
    );
  },

  create(data: CreateClienteDTO): number {
    const db = getDatabaseSync();
    const result = db.runSync(
      `INSERT INTO clientes (nome, telefone, email, endereco, data_nascimento, observacoes, foto_uri)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.nome,
        data.telefone ?? null,
        data.email ?? null,
        data.endereco ?? null,
        data.data_nascimento ?? null,
        data.observacoes ?? null,
        data.foto_uri ?? null,
      ]
    );
    return result.lastInsertRowId;
  },

  update(id: number, data: UpdateClienteDTO): void {
    const db = getDatabaseSync();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.nome !== undefined) { fields.push('nome = ?'); values.push(data.nome); }
    if (data.telefone !== undefined) { fields.push('telefone = ?'); values.push(data.telefone); }
    if (data.email !== undefined) { fields.push('email = ?'); values.push(data.email); }
    if (data.endereco !== undefined) { fields.push('endereco = ?'); values.push(data.endereco); }
    if (data.data_nascimento !== undefined) { fields.push('data_nascimento = ?'); values.push(data.data_nascimento); }
    if (data.observacoes !== undefined) { fields.push('observacoes = ?'); values.push(data.observacoes); }
    if (data.foto_uri !== undefined) { fields.push('foto_uri = ?'); values.push(data.foto_uri); }

    if (fields.length === 0) return;
    fields.push("updated_at = datetime('now','localtime')");
    values.push(id);
    db.runSync(`UPDATE clientes SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  desativar(id: number): void {
    const db = getDatabaseSync();
    db.runSync(
      "UPDATE clientes SET ativo = 0, updated_at = datetime('now','localtime') WHERE id = ?",
      [id]
    );
  },
};
