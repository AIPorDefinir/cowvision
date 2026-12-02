import { readFile } from "node:fs/promises";
import pg from "pg";
import { hashear } from "../src/lib/contrasena.ts";

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) {
  console.log("Sin DATABASE_URL_UNPOOLED; no se toca la base.");
  process.exit(0);
}

const usuario = process.env.SEMILLA_USUARIO || "prueba";
const nombre = process.env.SEMILLA_NOMBRE || "Cuenta de prueba";
const contrasena = process.env.SEMILLA_CONTRASENA ?? "";

const cliente = new pg.Client({ connectionString: url });
try {
  await cliente.connect();
  await cliente.query(await readFile(new URL("../db/esquema.sql", import.meta.url), "utf8"));
  console.log("Esquema v2 listo.");
  if (contrasena.length >= 10) {
    const { rowCount } = await cliente.query(
      `INSERT INTO usuarios (usuario, nombre, hash_contrasena)
       SELECT $1::text, $2::text, $3::text WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE lower(usuario) = lower($1))`,
      [usuario, nombre, await hashear(contrasena)],
    );
    console.log(rowCount ? `Cuenta ${usuario} creada.` : `La cuenta ${usuario} ya existía.`);
  } else if (contrasena) {
    console.log("SEMILLA_CONTRASENA tiene menos de 10 caracteres; no se crea la cuenta.");
  }
} catch (error) {
  console.error(`No se pudo preparar la base: ${(error as { code?: string }).code ?? "error"}`);
  process.exit(1);
} finally {
  await cliente.end().catch(() => {});
}
