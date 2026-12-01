import pg from "pg";

const global = globalThis as typeof globalThis & { __pool?: pg.Pool };

export function bd(): pg.Pool {
  if (!global.__pool) {
    global.__pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  }
  return global.__pool;
}

export async function consulta<T extends pg.QueryResultRow>(sql: string, valores: unknown[] = []): Promise<T[]> {
  const { rows } = await bd().query<T>(sql, valores);
  return rows;
}

export async function transaccion<T>(fn: (cliente: pg.PoolClient) => Promise<T>): Promise<T> {
  const cliente = await bd().connect();
  try {
    await cliente.query("BEGIN");
    const resultado = await fn(cliente);
    await cliente.query("COMMIT");
    return resultado;
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release();
  }
}
