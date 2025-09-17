import { pool } from "../db";
import type { Usuario } from "../types";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

const mapRowToUsuario = (row: any): Usuario => ({
  id: row.id,
  nombre: row.nombre,
  email: row.email,
  fechaCreacion: new Date(row.fecha_creacion),
});

export async function getAll(): Promise<Usuario[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, nombre, email, fecha_creacion FROM usuarios ORDER BY id DESC"
  );
  return rows.map(mapRowToUsuario);
}

export async function getById(id: number): Promise<Usuario | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, nombre, email, fecha_creacion FROM usuarios WHERE id = ?",
    [id]
  );
  if (!rows.length) return null;
  return mapRowToUsuario(rows[0]);
}

export async function create(nombre: string, email: string): Promise<Usuario> {
  const [result] = await pool.execute<ResultSetHeader>(
    "INSERT INTO usuarios (nombre, email) VALUES (?, ?)",
    [nombre, email]
  );
  const insertId = (result as ResultSetHeader).insertId;
  const u = await getById(insertId);
  if (!u) throw new Error("No se pudo recuperar el usuario insertado");
  return u;
}

type NuevoUsuario = { nombre: string; email: string };

export async function createMany(lista: NuevoUsuario[]): Promise<{
  insertados: number;
  duplicados: string[]; // emails duplicados
  usuarios: Usuario[];
}> {
  if (!Array.isArray(lista) || lista.length === 0) {
    return { insertados: 0, duplicados: [], usuarios: [] };
  }

  const conn = await pool.getConnection();
  const duplicados: string[] = [];
  const creados: Usuario[] = [];

  try {
    await conn.beginTransaction();

    for (const item of lista) {
      try {
        const [result] = await conn.execute<ResultSetHeader>(
          "INSERT INTO usuarios (nombre, email) VALUES (?, ?)",
          [item.nombre, item.email]
        );
        const id = (result as ResultSetHeader).insertId;
        const [rows] = await conn.query<RowDataPacket[]>(
          "SELECT id, nombre, email, fecha_creacion FROM usuarios WHERE id = ?",
          [id]
        );
        if (rows.length) creados.push(mapRowToUsuario(rows[0]));
      } catch (err: any) {
        // Código 1062 = Duplicate entry (violación UNIQUE)
        if (err?.code === "ER_DUP_ENTRY" || err?.errno === 1062) {
          duplicados.push(item.email);
          // seguimos con el próximo
        } else {
          throw err;
        }
      }
    }

    await conn.commit();
    return { insertados: creados.length, duplicados, usuarios: creados };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function removeById(id: number): Promise<boolean> {
  const [result] = await pool.execute<ResultSetHeader>(
    "DELETE FROM usuarios WHERE id = ?",
    [id]
  );
  return (result as ResultSetHeader).affectedRows > 0;
}
