/** UTMs, origem, id de sessão e eventos de funil (POST /api/event com sendBeacon). */
import { CHAVES_UTM, dispositivoPorUA, resolverOrigem, type Utms } from "../lib/origem.js";
import { gravar, ler } from "./armazenamento";

export interface Contexto extends Utms {
  sid: string;
  origem: string;
  dispositivo: "mobile" | "desktop";
}

const CHAVE = "lb_ctx";

function novoSid(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** Captura na primeira visita da sessão; depois reaproveita (navegação interna não apaga a origem). */
export function contexto(): Contexto {
  const salvo = ler<Contexto | null>(CHAVE, null);
  if (salvo) return salvo;
  const params = new URLSearchParams(location.search);
  const utms: Utms = {};
  for (const k of CHAVES_UTM) {
    const v = params.get(k);
    if (v) utms[k] = v.slice(0, 120);
  }
  const ctx: Contexto = {
    ...utms,
    sid: novoSid(),
    origem: resolverOrigem(utms, document.referrer),
    dispositivo: dispositivoPorUA(navigator.userAgent),
  };
  gravar(CHAVE, ctx);
  return ctx;
}

export function registrar(evento: string, meta?: Record<string, string | number | boolean>): void {
  const c = contexto();
  const corpo = JSON.stringify({
    sid: c.sid,
    evento,
    origem: c.origem,
    dispositivo: c.dispositivo,
    utm_source: c.utm_source,
    utm_campaign: c.utm_campaign,
    meta,
  });
  try {
    if (navigator.sendBeacon?.("/api/event", new Blob([corpo], { type: "text/plain" }))) return;
  } catch {
    /* cai no fetch */
  }
  fetch("/api/event", { method: "POST", body: corpo, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
}
