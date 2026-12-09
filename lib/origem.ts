/** Resolve a origem da visita pelos UTMs ou, sem eles, pelo referrer. */
export interface Utms {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
}

export const CHAVES_UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

export function origemPorReferrer(referrer: string | null | undefined): string {
  if (!referrer) return "direto";
  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return "direto";
  }
  if (/(^|\.)instagram\.com$/.test(host) || host === "l.instagram.com") return "instagram";
  if (/(^|\.)linkedin\.com$/.test(host) || host === "lnkd.in") return "linkedin";
  if (/whatsapp\.(com|net)$/.test(host) || host === "wa.me") return "whatsapp";
  if (/(^|\.)google\./.test(host)) return "google";
  if (/(^|\.)(facebook\.com|fb\.com)$/.test(host)) return "facebook";
  if (/(^|\.)youtube\.com$/.test(host)) return "youtube";
  return "outro";
}

const UTM_SOURCE_ORIGEM: Record<string, string> = {
  ig: "instagram",
  instagram: "instagram",
  li: "linkedin",
  linkedin: "linkedin",
  wa: "whatsapp",
  whatsapp: "whatsapp",
};

export function resolverOrigem(utms: Utms, referrer: string | null | undefined): string {
  const src = utms.utm_source?.toLowerCase().trim();
  if (src) return UTM_SOURCE_ORIGEM[src] ?? src.slice(0, 40);
  return origemPorReferrer(referrer);
}

export const dispositivoPorUA = (ua: string | null | undefined): "mobile" | "desktop" =>
  /Mobi|Android|iPhone|iPad|iPod/i.test(ua ?? "") ? "mobile" : "desktop";
