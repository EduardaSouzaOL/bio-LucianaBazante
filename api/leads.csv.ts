import { json, tokenValido, type Req, type Res } from "../lib/http.js";
import { getSql } from "../lib/db.js";
import { paraCsv } from "../lib/csv.js";

/** GET /api/leads.csv?token=ADMIN_TOKEN — exporta os leads para planilha. */
export default async function handler(req: Req, res: Res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { erro: "Método não permitido" });
  }
  const url = new URL(req.url ?? "/", "http://x");
  // Preferir o cabeçalho Authorization (não fica em logs); ?token= é aceito para abrir direto no navegador.
  const token = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "") || url.searchParams.get("token") || "";
  if (!tokenValido(token, process.env.ADMIN_TOKEN)) return json(res, 401, { erro: "Não autorizado" });

  const rows = (await getSql()`
    select protocolo, to_char(criado_em at time zone 'America/Recife', 'YYYY-MM-DD HH24:MI') as criado_em,
           segmento, status, nome, empresa, cargo, porte, problema, detalhe_problema, formato, ocasiao,
           canal, whatsapp, email, origem, utm_source, utm_medium, utm_campaign, utm_content, dispositivo, email_enviado
    from leads order by criado_em desc
  `) as Record<string, unknown>[];

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end(paraCsv(rows));
}
