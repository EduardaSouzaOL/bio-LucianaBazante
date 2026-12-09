/** GA4 e Meta Pixel: só carregam se o ID existir E a pessoa aceitar no banner. */
import { gravar, ler } from "./armazenamento";

export const GA4_ID = (import.meta.env.VITE_GA4_ID as string | undefined)?.trim() || "";
export const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim() || "";
export const temTerceiros = Boolean(GA4_ID || PIXEL_ID);

const CHAVE = "lb_cookies";
export type Escolha = "aceito" | "recusado" | null;

export function escolhaCookies(): Escolha {
  try {
    const v = localStorage.getItem(CHAVE) as Escolha;
    if (v) return v;
  } catch {
    /* sem localStorage */
  }
  return ler<Escolha>(CHAVE, null);
}

export function salvarEscolha(e: Exclude<Escolha, null>): void {
  try {
    localStorage.setItem(CHAVE, e);
  } catch {
    gravar(CHAVE, e);
  }
  if (e === "aceito") carregarTerceiros();
}

let carregado = false;
function script(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: ((...a: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...a: unknown[]) => void } };

export function carregarTerceiros(): void {
  if (carregado || !temTerceiros || escolhaCookies() !== "aceito") return;
  carregado = true;
  const w = window as W;
  if (/^G-[A-Z0-9]+$/.test(GA4_ID)) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("js", new Date());
    w.gtag("config", GA4_ID, { anonymize_ip: true });
    script(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);
  }
  if (/^\d{5,20}$/.test(PIXEL_ID)) {
    const fbq = function (...a: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...a);
      else fbq.queue!.push(a);
    } as NonNullable<W["fbq"]>;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    w.fbq = fbq;
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
    script("https://connect.facebook.net/en_US/fbevents.js");
  }
}

/** Evento de conversão para GA4/Pixel (só se carregados). */
export function conversao(): void {
  const w = window as W;
  w.gtag?.("event", "generate_lead");
  w.fbq?.("track", "Lead");
}
