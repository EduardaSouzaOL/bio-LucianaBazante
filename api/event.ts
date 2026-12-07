import { json, lerCorpo, origemPermitida, type Req, type Res } from "../lib/http.js";
import { eventoPermitido, eventoSchema } from "../lib/schema.js";
import { getSql } from "../lib/db.js";

/** Eventos de funil (enviados com navigator.sendBeacon). Sempre responde 204 para não atrapalhar a página. */
export default async function handler(req: Req, res: Res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { erro: "Método não permitido" });
  }
  res.statusCode = 204;
  try {
    if (!origemPermitida(req)) return res.end();
    const p = eventoSchema.safeParse(await lerCorpo(req, 4000));
    if (!p.success || !eventoPermitido(p.data.evento)) return res.end();
    const e = p.data;
    const sql = getSql();
    await sql`
      insert into eventos (sid, evento, origem, dispositivo, utm_source, utm_campaign, meta)
      values (${e.sid}, ${e.evento}, ${e.origem ?? null}, ${e.dispositivo ?? null}, ${e.utm_source ?? null},
              ${e.utm_campaign ?? null}, ${e.meta ? JSON.stringify(e.meta) : null})
    `;
  } catch (err) {
    console.error("Falha ao gravar evento", err);
  }
  return res.end();
}
