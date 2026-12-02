import { readFile } from "node:fs/promises";
import pg from "pg";

const sql = await readFile(new URL("../db/esquema.sql", import.meta.url), "utf8");
const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL });
await cliente.connect();
await cliente.query(sql);
await cliente.end();
console.log("Esquema v2 listo.");
