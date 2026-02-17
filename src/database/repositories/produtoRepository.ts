import { getDatabaseSync } from '../connection';

export interface Produto {
  id: number;
  nome: string;
  descricao: string | null;
  categoria_id: number | null;
  marca: string | null;
  codigo_barras: string | null;
  preco_custo: number;
  preco_venda: number;
  quantidade_estoque: number;
  estoque_minimo: number;
  foto_uri: string | null;
  ativo: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProdutoDTO {
  nome: string;
  descricao?: string;
  categoria_id?: number;
  marca?: string;
  codigo_barras?: string;
  preco_custo: number;
  preco_venda: number;
  quantidade_estoque?: number;
  estoque_minimo?: number;
  foto_uri?: string;
}

export type UpdateProdutoDTO = Partial<CreateProdutoDTO>;

export const produtoRepository = {
  findAll(filtro?: string, categoriaId?: number | null): Produto[] {
    const db = getDatabaseSync();
    let sql = 'SELECT * FROM produtos WHERE ativo = 1';
    const params: (string | number | null)[] = [];

    if (filtro) {
      sql += ' AND (nome LIKE ? OR codigo_barras LIKE ?)';
      params.push(`%${filtro}%`, `%${filtro}%`);
    }
    if (categoriaId) {
      sql += ' AND categoria_id = ?';
      params.push(categoriaId);
    }
    sql += ' ORDER BY nome';
    return db.getAllSync<Produto>(sql, params);
  },

  findById(id: number): Produto | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Produto>('SELECT * FROM produtos WHERE id = ?', [id]);
  },

  findByCodigoBarras(codigo: string): Produto | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Produto>(
      'SELECT * FROM produtos WHERE codigo_barras = ? AND ativo = 1',
      [codigo]
    );
  },

  findAtivos(): Produto[] {
    const db = getDatabaseSync();
    return db.getAllSync<Produto>(
      'SELECT * FROM produtos WHERE ativo = 1 ORDER BY nome'
    );
  },

  findComEstoqueBaixo(): Produto[] {
    const db = getDatabaseSync();
    return db.getAllSync<Produto>(
      'SELECT * FROM produtos WHERE ativo = 1 AND quantidade_estoque <= estoque_minimo ORDER BY quantidade_estoque ASC'
    );
  },

  create(data: CreateProdutoDTO): number {
    const db = getDatabaseSync();
    const result = db.runSync(
      `INSERT INTO produtos (nome, descricao, categoria_id, marca, codigo_barras, preco_custo, preco_venda, quantidade_estoque, estoque_minimo, foto_uri)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.nome,
        data.descricao ?? null,
        data.categoria_id ?? null,
        data.marca ?? null,
        data.codigo_barras ?? null,
        data.preco_custo,
        data.preco_venda,
        data.quantidade_estoque ?? 0,
        data.estoque_minimo ?? 5,
        data.foto_uri ?? null,
      ]
    );
    return result.lastInsertRowId;
  },

  update(id: number, data: UpdateProdutoDTO): void {
    const db = getDatabaseSync();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.nome !== undefined) { fields.push('nome = ?'); values.push(data.nome); }
    if (data.descricao !== undefined) { fields.push('descricao = ?'); values.push(data.descricao); }
    if (data.categoria_id !== undefined) { fields.push('categoria_id = ?'); values.push(data.categoria_id); }
    if (data.marca !== undefined) { fields.push('marca = ?'); values.push(data.marca); }
    if (data.codigo_barras !== undefined) { fields.push('codigo_barras = ?'); values.push(data.codigo_barras); }
    if (data.preco_custo !== undefined) { fields.push('preco_custo = ?'); values.push(data.preco_custo); }
    if (data.preco_venda !== undefined) { fields.push('preco_venda = ?'); values.push(data.preco_venda); }
    if (data.estoque_minimo !== undefined) { fields.push('estoque_minimo = ?'); values.push(data.estoque_minimo); }
    if (data.foto_uri !== undefined) { fields.push('foto_uri = ?'); values.push(data.foto_uri); }

    if (fields.length === 0) return;
    fields.push("updated_at = datetime('now','localtime')");
    values.push(id);
    db.runSync(`UPDATE produtos SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  desativar(id: number): void {
    const db = getDatabaseSync();
    db.runSync(
      "UPDATE produtos SET ativo = 0, updated_at = datetime('now','localtime') WHERE id = ?",
      [id]
    );
  },

  updateEstoque(id: number, novaQuantidade: number): void {
    const db = getDatabaseSync();
    db.runSync(
      "UPDATE produtos SET quantidade_estoque = ?, updated_at = datetime('now','localtime') WHERE id = ?",
      [novaQuantidade, id]
    );
  },
};
