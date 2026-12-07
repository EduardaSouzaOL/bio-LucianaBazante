/** E-mail de aviso para a equipe comercial a cada diagnóstico (Resend). */
import type { Lead } from "./schema.js";
import type { Segmento } from "./segmento.js";

export const escapeHtml = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const ROTULO: Record<Segmento, string> = { quente: "🔥 QUENTE", morno: "MORNO", pf: "PF" };

export const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0] ?? "";

export function dataHoraRecife(d: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Recife",
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

/** Primeira mensagem pronta, assinada por Eduarda Souza. */
export function mensagemResposta(l: Lead): string {
  const problema = (l.problema[0] ?? "").replace(/^./, (c) => c.toLowerCase());
  const onde = l.empresa ? `na ${l.empresa}` : "no seu dia a dia";
  return `Olá, ${primeiroNome(l.nome)}! Aqui é a Eduarda Souza, do comercial da Lu Bazante. Li seu diagnóstico: você comentou que ${problema}. Antes de falar de formato, queria entender o que está por trás disso ${onde}. Podemos conversar?`;
}

export function linkResposta(l: Lead, protocolo: string): { href: string; rotulo: string } {
  const msg = mensagemResposta(l);
  if (l.canal === "whatsapp") {
    return { href: `https://wa.me/55${l.whatsapp}?text=${encodeURIComponent(msg)}`, rotulo: "Responder no WhatsApp" };
  }
  const assunto = `Seu diagnóstico com a Lu Bazante (${protocolo})`;
  return {
    href: `mailto:${encodeURIComponent(l.email ?? "")}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(msg)}`,
    rotulo: "Responder por e-mail",
  };
}

export function assuntoEmail(l: Lead, seg: Segmento): string {
  const canal = l.canal === "email" ? " · E-MAIL" : "";
  const empresa = l.empresa ?? "Pessoa física";
  // Assunto é texto puro: remove quebras de linha para evitar injeção de cabeçalho.
  return `[${ROTULO[seg]}${canal}] Novo diagnóstico: ${l.nome} · ${empresa} (${l.porte})`.replace(/[\r\n]+/g, " ");
}

export function htmlEmail(l: Lead, seg: Segmento, protocolo: string, quando: Date): string {
  const resp = linkResposta(l, protocolo);
  const contato = l.canal === "whatsapp" ? `WhatsApp: ${l.whatsapp}` : `E-mail: ${l.email}`;
  const linhas: [string, string][] = [
    ["Protocolo", protocolo],
    ["Segmento", ROTULO[seg]],
    ["Nome", l.nome],
    ["Empresa", l.empresa ?? "—"],
    ["Cargo", l.cargo ?? "—"],
    ["Porte", l.porte],
    ["Problema", l.problema.join(" · ")],
    ["O que está por trás", l.detalhe_problema ?? "—"],
    ["Formato", l.formato.join(" · ")],
    [l.pf ? "Quando começar" : "Momento", l.ocasiao],
    ["Retorno por", contato],
    ["Origem", l.origem ?? "—"],
    ["UTMs", [l.utm_source, l.utm_medium, l.utm_campaign, l.utm_content].filter(Boolean).join(" / ") || "—"],
    ["Dispositivo", l.dispositivo ?? "—"],
    ["Recebido em", `${dataHoraRecife(quando)} (Recife)`],
  ];
  const tr = linhas
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #2D3C52;color:#B8C0CC;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:8px 12px;border-bottom:1px solid #2D3C52;color:#FFFFFF;font-size:14px">${escapeHtml(v)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#051123;font-family:Arial,Helvetica,sans-serif;color:#FFFFFF">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.1em;color:#FDD14A">NOVO DIAGNÓSTICO · ${escapeHtml(ROTULO[seg])}</p>
<h1 style="margin:0 0 16px;font-size:22px">${escapeHtml(l.nome)}${l.empresa ? ` · ${escapeHtml(l.empresa)}` : ""}</h1>
<p style="margin:0 0 20px"><a href="${escapeHtml(resp.href)}" style="display:inline-block;background:#E6105D;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 18px;border-radius:12px">${escapeHtml(resp.rotulo)}</a></p>
<table style="width:100%;border-collapse:collapse;background:#0B1A30;border-radius:12px">${tr}</table>
<p style="margin:20px 0 0;font-size:12px;color:#B8C0CC">Mensagem pronta no botão: “${escapeHtml(mensagemResposta(l))}”</p>
</div></body></html>`;
}

export interface Envio {
  from: string;
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export function montarEnvio(l: Lead, seg: Segmento, protocolo: string, quando: Date, env: NodeJS.ProcessEnv): Envio {
  const to = env.LEAD_NOTIFY_TO;
  if (!to) throw new Error("LEAD_NOTIFY_TO não configurado");
  return {
    from: env.LEAD_FROM || "onboarding@resend.dev",
    to,
    subject: assuntoEmail(l, seg),
    html: htmlEmail(l, seg, protocolo, quando),
    // Canal e-mail: "Responder" no Gmail já vai para o lead. Canal WhatsApp: sem reply_to.
    ...(l.canal === "email" && l.email ? { replyTo: l.email } : {}),
  };
}

/** Envia pelo Resend com tempo limite. Lança erro se falhar. */
export async function enviarResend(envio: Envio, apiKey: string | undefined, timeoutMs = 8000): Promise<void> {
  if (!apiKey) throw new Error("RESEND_API_KEY não configurada");
  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);
  const tarefa = resend.emails.send(envio).then(({ error }) => {
    if (error) throw new Error(`Resend: ${error.name ?? ""} ${error.message}`);
  });
  const limite = new Promise<never>((_, rej) => setTimeout(() => rej(new Error("Resend: tempo esgotado")), timeoutMs));
  await Promise.race([tarefa, limite]);
}
