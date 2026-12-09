/** Acesso ao Neon Postgres (driver HTTP serverless). */
import { neon } from "@neondatabase/serverless";
import type { Lead } from "./schema.js";
import type { Segmento } from "./segmento.js";

export type Sql = ReturnType<typeof neon>;

let cache: Sql | null = null;
export function getSql(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não configurada");
  cache ??= neon(url);
  return cache;
}

/** Quantos envios este IP (hash) fez nos últimos 10 minutos, sem contar o atual (que é registrado aqui). */
export async function contarEnvios(sql: Sql, ipHash: string): Promise<number> {
  const rows = (await sql`
    with novo as (insert into rate_limit (ip_hash) values (${ipHash}) returning 1)
    select count(*)::int as n from rate_limit
    where ip_hash = ${ipHash} and criado_em > now() - interval '10 minutes'
  `) as { n: number }[];
  // Limpeza barata de registros antigos (1% das vezes).
  if (Math.random() < 0.01) await sql`delete from rate_limit where criado_em < now() - interval '1 day'`;
  return rows[0]?.n ?? 0;
}

/** Próximo número do mês. Se a gravação do lead falhar depois, o número fica sem uso (lacuna aceita). */
export async function proximoProtocolo(sql: Sql, aamm: string): Promise<number> {
  const rows = (await sql`
    insert into protocolo_seq (mes, ultimo) values (${aamm}, 1)
    on conflict (mes) do update set ultimo = protocolo_seq.ultimo + 1
    returning ultimo
  `) as { ultimo: number }[];
  return rows[0].ultimo;
}

export async function inserirLead(sql: Sql, protocolo: string, segmento: Segmento, l: Lead): Promise<void> {
  await sql`
    insert into leads (
      protocolo, nome, empresa, cargo, problema, detalhe_problema, formato, ocasiao, porte,
      canal, whatsapp, email, segmento, consentimento,
      utm_source, utm_medium, utm_campaign, utm_content, origem, dispositivo
    ) values (
      ${protocolo}, ${l.nome}, ${l.empresa}, ${l.cargo}, ${l.problema}, ${l.detalhe_problema}, ${l.formato},
      ${l.ocasiao}, ${l.porte}, ${l.canal}, ${l.whatsapp}, ${l.email}, ${segmento}, ${l.consentimento},
      ${l.utm_source ?? null}, ${l.utm_medium ?? null}, ${l.utm_campaign ?? null}, ${l.utm_content ?? null},
      ${l.origem ?? null}, ${l.dispositivo ?? null}
    )
  `;
}

export async function marcarEmailEnviado(sql: Sql, protocolo: string): Promise<void> {
  await sql`update leads set email_enviado = true where protocolo = ${protocolo}`;
}
