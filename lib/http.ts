/** Utilidades HTTP mínimas para as funções da Vercel (Node runtime). */
import type { IncomingMessage, ServerResponse } from "node:http";

export type Req = IncomingMessage & { body?: unknown; query?: Record<string, string | string[]> };
export type Res = ServerResponse;

export function json(res: Res, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function ipDe(req: Req): string {
  const fwd = req.headers["x-forwarded-for"];
  const primeiro = (Array.isArray(fwd) ? fwd[0] : fwd)?.split(",")[0]?.trim();
  return primeiro || (req.headers["x-real-ip"] as string) || req.socket?.remoteAddress || "desconhecido";
}

/** A Vercel já faz o parse de JSON em req.body; sendBeacon chega como text/plain. */
export async function lerCorpo(req: Req, limite = 16_000): Promise<unknown> {
  if (req.body !== undefined && req.body !== null && typeof req.body !== "string") return req.body;
  let texto = typeof req.body === "string" ? req.body : "";
  if (!texto) {
    const partes: Buffer[] = [];
    let bytes = 0;
    for await (const pedaco of req) {
      const b = Buffer.isBuffer(pedaco) ? pedaco : Buffer.from(pedaco);
      bytes += b.length;
      if (bytes > limite) throw new Error("corpo grande demais");
      partes.push(b);
    }
    texto = Buffer.concat(partes).toString("utf8"); // junta antes de decodificar: não quebra acentos
  }
  if (Buffer.byteLength(texto) > limite) throw new Error("corpo grande demais");
  return texto ? JSON.parse(texto) : {};
}

/** Aceita só requisições do próprio site (quando o navegador manda Origin). */
export function origemPermitida(req: Req): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Comparação em tempo constante para o token de admin. */
export function tokenValido(recebido: string | undefined, esperado: string | undefined): boolean {
  if (!recebido || !esperado || esperado.length < 16) return false;
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
