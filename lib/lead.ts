/** Regra de negócio do POST /api/lead, separada do HTTP para poder testar. */
import { createHash } from "node:crypto";
import { leadSchema, type Lead } from "./schema.js";
import { calcularSegmento, type Segmento } from "./segmento.js";
import { anoMes, formatarProtocolo } from "./protocolo.js";
import { erros } from "../src/content.js";

export const LIMITE_ENVIOS = 5; // por IP a cada 10 minutos
export const TEMPO_MINIMO_MS = 4000;

export interface Dependencias {
  contarEnvios(ipHash: string): Promise<number>;
  proximoProtocolo(aamm: string): Promise<number>;
  inserirLead(protocolo: string, segmento: Segmento, lead: Lead): Promise<void>;
  enviarEmail(lead: Lead, segmento: Segmento, protocolo: string, quando: Date): Promise<void>;
  marcarEmailEnviado(protocolo: string): Promise<void>;
  agora(): Date;
  log(msg: string, err?: unknown): void;
}

export type Resultado =
  | { status: 200; body: { protocolo: string; segmento: Segmento } }
  | { status: 400; body: { erro: string; campos: string[] } }
  | { status: 429; body: { erro: string } }
  | { status: 500; body: { erro: string } };

export const hashIp = (ip: string, sal: string) => createHash("sha256").update(`${sal}:${ip}`).digest("hex").slice(0, 32);

/** Resposta falsa para robôs: parece sucesso, mas nada é gravado. */
function respostaFalsa(agora: Date): Resultado {
  return { status: 200, body: { protocolo: formatarProtocolo(anoMes(agora), Math.floor(Math.random() * 900) + 100), segmento: "morno" } };
}

export async function processarLead(corpo: unknown, ipHash: string, deps: Dependencias): Promise<Resultado> {
  const agora = deps.agora();
  const bruto = (corpo && typeof corpo === "object" ? corpo : {}) as Record<string, unknown>;

  // 1. Antispam: honeypot preenchido ou preenchimento rápido demais.
  if (typeof bruto._hp === "string" && bruto._hp.trim() !== "") return respostaFalsa(agora);
  if (typeof bruto._elapsed === "number" && bruto._elapsed < TEMPO_MINIMO_MS) return respostaFalsa(agora);

  const parsed = leadSchema.safeParse(bruto);
  if (!parsed.success) {
    const campos = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "")))].filter(Boolean);
    return { status: 400, body: { erro: "Dados inválidos", campos } };
  }
  const lead = parsed.data;

  try {
    // 2. Rate limit por IP.
    const n = await deps.contarEnvios(ipHash);
    if (n >= LIMITE_ENVIOS) return { status: 429, body: { erro: erros.rateLimit } };

    // 3. Segmento calculado no servidor + protocolo.
    const segmento = calcularSegmento(lead);
    const protocolo = formatarProtocolo(anoMes(agora), await deps.proximoProtocolo(anoMes(agora)));

    // 4. Grava.
    await deps.inserirLead(protocolo, segmento, lead);

    // 5. E-mail. Se falhar, o lead continua salvo e a pessoa vê sucesso.
    try {
      await deps.enviarEmail(lead, segmento, protocolo, agora);
      await deps.marcarEmailEnviado(protocolo);
    } catch (err) {
      deps.log(`Falha ao enviar e-mail do lead ${protocolo}`, err);
    }

    // 6. Responde.
    return { status: 200, body: { protocolo, segmento } };
  } catch (err) {
    deps.log("Falha ao gravar lead", err);
    return { status: 500, body: { erro: erros.envio } };
  }
}
