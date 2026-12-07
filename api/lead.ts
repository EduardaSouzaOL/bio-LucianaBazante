import { ipDe, json, lerCorpo, origemPermitida, type Req, type Res } from "../lib/http.js";
import { hashIp, processarLead } from "../lib/lead.js";
import { contarEnvios, getSql, inserirLead, marcarEmailEnviado, proximoProtocolo } from "../lib/db.js";
import { enviarResend, montarEnvio } from "../lib/email.js";
import { erros } from "../src/content.js";

export default async function handler(req: Req, res: Res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { erro: "Método não permitido" });
  }
  if (!origemPermitida(req)) return json(res, 403, { erro: "Origem não permitida" });

  let corpo: unknown;
  try {
    corpo = await lerCorpo(req);
  } catch {
    return json(res, 400, { erro: "Corpo inválido" });
  }

  let sql: ReturnType<typeof getSql>;
  try {
    sql = getSql();
  } catch (err) {
    console.error("Banco não configurado", err);
    return json(res, 500, { erro: erros.envio });
  }
  const sal = process.env.RATE_LIMIT_SALT || process.env.ADMIN_TOKEN || "lb";
  const r = await processarLead(corpo, hashIp(ipDe(req), sal), {
    contarEnvios: (h) => contarEnvios(sql, h),
    proximoProtocolo: (m) => proximoProtocolo(sql, m),
    inserirLead: (p, s, l) => inserirLead(sql, p, s, l),
    enviarEmail: (l, s, p, q) => enviarResend(montarEnvio(l, s, p, q, process.env), process.env.RESEND_API_KEY),
    marcarEmailEnviado: (p) => marcarEmailEnviado(sql, p),
    agora: () => new Date(),
    log: (m, e) => console.error(m, e),
  });
  return json(res, r.status, r.body);
}
