import { describe, expect, it, vi } from "vitest";
import { processarLead, type Dependencias, LIMITE_ENVIOS } from "../lib/lead";
import { leadSchema } from "../lib/schema";
import { assuntoEmail, htmlEmail, montarEnvio, mensagemResposta } from "../lib/email";

const valido = {
  nome: "Maria Souza",
  pf: false,
  empresa: "Grupo Exemplo",
  cargo: "Coordenadora de RH",
  problema: ["O procedimento existe, mas ninguém segue"],
  detalhe_problema: "Ninguém da operação participou.",
  formato: ["Treinamento para equipe"],
  ocasiao: "SIPAT",
  porte: "101 a 500",
  canal: "whatsapp",
  whatsapp: "81998484911",
  consentimento: true,
  _hp: "",
  _elapsed: 30000,
};

function deps(over: Partial<Dependencias> = {}) {
  const d: Dependencias = {
    contarEnvios: vi.fn(async () => 0),
    proximoProtocolo: vi.fn(async () => 7),
    inserirLead: vi.fn(async () => {}),
    enviarEmail: vi.fn(async () => {}),
    marcarEmailEnviado: vi.fn(async () => {}),
    agora: () => new Date("2026-12-07T15:00:00Z"),
    log: vi.fn(),
    ...over,
  };
  return d;
}

describe("POST /api/lead", () => {
  it("grava, envia e-mail e devolve protocolo + segmento calculado no servidor", async () => {
    const d = deps();
    const r = await processarLead({ ...valido, segmento: "pf" }, "h", d);
    expect(r).toEqual({ status: 200, body: { protocolo: "LB-2612-0007", segmento: "quente" } });
    expect(d.inserirLead).toHaveBeenCalledOnce();
    expect(d.marcarEmailEnviado).toHaveBeenCalledWith("LB-2612-0007");
  });

  it("honeypot preenchido: 200 falso, nada gravado", async () => {
    const d = deps();
    const r = await processarLead({ ...valido, _hp: "spam" }, "h", d);
    expect(r.status).toBe(200);
    expect(d.inserirLead).not.toHaveBeenCalled();
    expect(d.contarEnvios).not.toHaveBeenCalled();
  });

  it("preenchido em menos de 4 s: 200 falso, nada gravado", async () => {
    const d = deps();
    const r = await processarLead({ ...valido, _elapsed: 1500 }, "h", d);
    expect(r.status).toBe(200);
    expect(d.inserirLead).not.toHaveBeenCalled();
  });

  it("rate limit: 6º envio em 10 min recebe 429", async () => {
    const d = deps({ contarEnvios: vi.fn(async () => LIMITE_ENVIOS) });
    const r = await processarLead(valido, "h", d);
    expect(r.status).toBe(429);
    expect(d.inserirLead).not.toHaveBeenCalled();
    const ok = await processarLead(valido, "h", deps({ contarEnvios: vi.fn(async () => LIMITE_ENVIOS - 1) }));
    expect(ok.status).toBe(200);
  });

  it("Resend fora do ar: lead salvo e sucesso para a pessoa", async () => {
    const d = deps({ enviarEmail: vi.fn(async () => { throw new Error("Resend caiu"); }) });
    const r = await processarLead(valido, "h", d);
    expect(r.status).toBe(200);
    expect(d.inserirLead).toHaveBeenCalledOnce();
    expect(d.marcarEmailEnviado).not.toHaveBeenCalled();
    expect(d.log).toHaveBeenCalled();
  });

  it("banco fora do ar: 500 com mensagem amigável", async () => {
    const d = deps({ inserirLead: vi.fn(async () => { throw new Error("db"); }) });
    const r = await processarLead(valido, "h", d);
    expect(r.status).toBe(500);
  });

  it("dados inválidos: 400 com os campos", async () => {
    const r = await processarLead({ ...valido, nome: "Maria", whatsapp: "123" }, "h", deps());
    expect(r.status).toBe(400);
    if (r.status === 400) expect(r.body.campos).toEqual(expect.arrayContaining(["nome", "whatsapp"]));
    const sem = await processarLead({ ...valido, consentimento: false }, "h", deps());
    expect(sem.status).toBe(400);
  });

  it("recusa opção que não existe", async () => {
    const r = await processarLead({ ...valido, problema: ["<script>"] }, "h", deps());
    expect(r.status).toBe(400);
  });

  it("canal e-mail exige e-mail válido e ignora WhatsApp", () => {
    const p = leadSchema.safeParse({ ...valido, canal: "email", email: "Maria@Exemplo.com.br" });
    expect(p.success).toBe(true);
    if (p.success) {
      expect(p.data.email).toBe("maria@exemplo.com.br");
      expect(p.data.whatsapp).toBeNull();
    }
    expect(leadSchema.safeParse({ ...valido, canal: "email", email: "maria@" }).success).toBe(false);
  });

  it("pessoa física: empresa e cargo opcionais, opções de PF, porte forçado", () => {
    const p = leadSchema.safeParse({
      ...valido, pf: true, empresa: "", cargo: "", porte: null,
      problema: ["Virei líder e ainda não sei conduzir pessoas"], formato: ["Mentoria individual"], ocasiao: "Agora",
    });
    expect(p.success).toBe(true);
    if (p.success) expect(p.data.porte).toBe("Sou pessoa física");
  });
});

describe("e-mail", () => {
  const lead = leadSchema.parse({ ...valido, nome: "Maria <b>Souza</b>".replace(/<\/?b>/g, ""), empresa: 'Grupo "X" & Cia' });

  it("escapa texto do usuário no HTML", () => {
    const l = { ...lead, detalhe_problema: "<img src=x onerror=alert(1)>" };
    const html = htmlEmail(l, "quente", "LB-2612-0001", new Date());
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x");
    expect(html).toContain("Grupo &quot;X&quot; &amp; Cia");
  });

  it("assunto com rótulo e sem quebra de linha", () => {
    expect(assuntoEmail({ ...lead, nome: "A\r\nBcc: x" }, "quente")).not.toMatch(/[\r\n]/);
    expect(assuntoEmail(lead, "quente")).toMatch(/^\[🔥 QUENTE\] Novo diagnóstico: Maria Souza · Grupo/);
    expect(assuntoEmail({ ...lead, canal: "email" }, "morno")).toMatch(/^\[MORNO · E-MAIL\]/);
  });

  it("reply_to só no canal e-mail; destinatário vem do ambiente", () => {
    const env = { LEAD_NOTIFY_TO: "time@exemplo.com", LEAD_FROM: "" } as NodeJS.ProcessEnv;
    expect(montarEnvio(lead, "quente", "P", new Date(), env).replyTo).toBeUndefined();
    const e = montarEnvio({ ...lead, canal: "email", email: "maria@x.com", whatsapp: null }, "quente", "P", new Date(), env);
    expect(e.replyTo).toBe("maria@x.com");
    expect(e.to).toBe("time@exemplo.com");
    expect(e.from).toBe("onboarding@resend.dev");
    expect(() => montarEnvio(lead, "quente", "P", new Date(), {} as NodeJS.ProcessEnv)).toThrow();
  });

  it("mensagem pronta assinada pela Eduarda cita o problema", () => {
    expect(mensagemResposta(lead)).toMatch(/^Olá, Maria! Aqui é a Eduarda Souza.*o procedimento existe, mas ninguém segue/);
  });
});
