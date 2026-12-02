import pg from "pg";
import { hashear } from "../src/lib/contrasena.ts";

const usuario = process.env.SEMILLA_USUARIO || "prueba";
const nombre = process.env.SEMILLA_NOMBRE || "Cuenta de prueba";
const contrasena = process.env.SEMILLA_CONTRASENA ?? "";

if (contrasena.length < 10) {
  console.error("Define SEMILLA_CONTRASENA en .env, con al menos 10 caracteres.");
  process.exit(1);
}

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL });
await cliente.connect();
const hash = await hashear(contrasena);
const { rowCount } = await cliente.query(
  "UPDATE usuarios SET nombre = $2, hash_contrasena = $3, activo = true, intentos_fallidos = 0, bloqueado_hasta = NULL WHERE lower(usuario) = lower($1)",
  [usuario, nombre, hash],
);
if (!rowCount) {
  await cliente.query("INSERT INTO usuarios (usuario, nombre, hash_contrasena) VALUES ($1, $2, $3)", [usuario, nombre, hash]);
}
await cliente.end();
console.log(`Cuenta ${usuario} lista.`);
