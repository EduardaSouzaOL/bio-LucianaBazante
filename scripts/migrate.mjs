// Roda as migrações de db/migrations em ordem. Uso: DATABASE_URL=... npm run migrate
import { readdir, readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

try {
  process.loadEnvFile?.(".env"); // Node 20.12+/21.7+; sem .env, segue com o ambiente
} catch {
  /* sem .env */
}
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Defina DATABASE_URL (copie do painel da Vercel ou rode `vercel env pull .env`).");
  process.exit(1);
}
const sql = neon(url);
await sql.query("create table if not exists schema_migrations (nome text primary key, aplicada_em timestamptz default now())");
const feitas = new Set((await sql.query("select nome from schema_migrations")).map((r) => r.nome));
const dir = new URL("../db/migrations/", import.meta.url);
for (const nome of (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort()) {
  if (feitas.has(nome)) continue;
  const texto = await readFile(new URL(nome, dir), "utf8");
  const comandos = texto
    .split(/;\s*$/m)
    .map((c) => c.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);
  await sql.transaction(comandos.map((c) => sql.query(c)).concat([sql.query("insert into schema_migrations (nome) values ($1)", [nome])]));
  console.log(`Aplicada: ${nome}`);
}
console.log("Migrações em dia.");
