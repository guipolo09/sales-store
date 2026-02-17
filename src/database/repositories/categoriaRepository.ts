import { getDatabaseSync } from '../connection';

export interface Categoria {
  id: number;
  nome: string;
  cor: string | null;
  created_at: string;
}

export interface CreateCategoriaDTO {
  nome: string;
  cor?: string;
}

export const categoriaRepository = {
  findAll(): Categoria[] {
    const db = getDatabaseSync();
    return db.getAllSync<Categoria>('SELECT * FROM categorias ORDER BY nome');
  },

  findById(id: number): Categoria | null {
    const db = getDatabaseSync();
    return db.getFirstSync<Categoria>('SELECT * FROM categorias WHERE id = ?', [id]);
  },

  create(data: CreateCategoriaDTO): number {
    const db = getDatabaseSync();
    const result = db.runSync(
      'INSERT INTO categorias (nome, cor) VALUES (?, ?)',
      [data.nome, data.cor ?? null]
    );
    return result.lastInsertRowId;
  },

  update(id: number, data: Partial<CreateCategoriaDTO>): void {
    const db = getDatabaseSync();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.nome !== undefined) { fields.push('nome = ?'); values.push(data.nome); }
    if (data.cor !== undefined) { fields.push('cor = ?'); values.push(data.cor); }

    if (fields.length === 0) return;
    values.push(id);
    db.runSync(`UPDATE categorias SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete(id: number): void {
    const db = getDatabaseSync();
    db.runSync('DELETE FROM categorias WHERE id = ?', [id]);
  },
};
