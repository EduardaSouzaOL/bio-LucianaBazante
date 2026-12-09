/** Contrato do POST /api/lead, validado com zod (mesmas regras do navegador). */
import { z } from "zod";
import {
  CANAIS,
  FORMATOS_EMPRESA,
  FORMATOS_PF,
  OCASIOES_EMPRESA,
  OCASIOES_PF,
  PORTES,
  PORTE_PF,
  PROBLEMAS_EMPRESA,
  PROBLEMAS_PF,
} from "../src/content.js";
import { erroCargo, erroDetalhe, erroEmail, erroEmpresa, erroNome, erroTelefone, somenteDigitos } from "./validadores.js";

const texto = (max: number) => z.string().max(max).transform((v) => v.replace(/\s+/g, " ").trim());
const utm = z.string().max(120).optional().nullable();
const unicos = (arr: string[]) => new Set(arr).size === arr.length;

export const leadSchema = z
  .object({
    nome: texto(120),
    pf: z.boolean().default(false),
    empresa: texto(120).optional().nullable(),
    cargo: texto(120).optional().nullable(),
    problema: z.array(z.string().max(120)).min(1).max(2).refine(unicos),
    detalhe_problema: z.string().max(400).optional().nullable(),
    formato: z.array(z.string().max(120)).min(1).max(2).refine(unicos),
    ocasiao: z.string().max(120),
    porte: z.enum(PORTES).optional().nullable(),
    canal: z.enum(CANAIS),
    whatsapp: z.string().max(30).optional().nullable(),
    email: z.string().max(254).optional().nullable(),
    consentimento: z.literal(true),
    utm_source: utm,
    utm_medium: utm,
    utm_campaign: utm,
    utm_content: utm,
    origem: z.string().max(40).optional().nullable(),
    dispositivo: z.enum(["mobile", "desktop"]).optional().nullable(),
    _hp: z.string().max(200).optional().nullable(),
    _elapsed: z.number().int().nonnegative().optional().nullable(),
  })
  .superRefine((d, ctx) => {
    const add = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    const e = erroNome(d.nome);
    if (e) add("nome", e);
    if (!d.pf) {
      const ee = erroEmpresa(d.empresa ?? "");
      if (ee) add("empresa", ee);
      const ec = erroCargo(d.cargo ?? "");
      if (ec) add("cargo", ec);
      if (!d.porte) add("porte", "Escolha o porte da empresa.");
    } else if (d.empresa && erroEmpresa(d.empresa)) {
      add("empresa", erroEmpresa(d.empresa));
    }
    const pf = d.pf || d.porte === PORTE_PF;
    const problemas: readonly string[] = pf ? PROBLEMAS_PF : PROBLEMAS_EMPRESA;
    const formatos: readonly string[] = pf ? FORMATOS_PF : FORMATOS_EMPRESA;
    const ocasioes: readonly string[] = pf ? OCASIOES_PF : OCASIOES_EMPRESA;
    if (!d.problema.every((p) => problemas.includes(p))) add("problema", "Opção de problema inválida.");
    if (!d.formato.every((f) => formatos.includes(f))) add("formato", "Opção de formato inválida.");
    if (!ocasioes.includes(d.ocasiao)) add("ocasiao", "Opção de momento inválida.");
    const ed = erroDetalhe(d.detalhe_problema ?? undefined);
    if (ed) add("detalhe_problema", ed);
    if (d.canal === "whatsapp") {
      const et = erroTelefone(d.whatsapp ?? "");
      if (et) add("whatsapp", et);
    } else {
      const em = erroEmail(d.email ?? "");
      if (em) add("email", em);
    }
  })
  .transform((d) => {
    const pf = d.pf || d.porte === PORTE_PF;
    return {
      ...d,
      pf,
      empresa: d.empresa || null,
      cargo: pf ? null : d.cargo || null,
      porte: pf ? PORTE_PF : (d.porte as string),
      detalhe_problema: d.detalhe_problema?.trim() || null,
      whatsapp: d.canal === "whatsapp" ? somenteDigitos(d.whatsapp ?? "") : null,
      email: d.canal === "email" ? (d.email ?? "").trim().toLowerCase() : null,
    };
  });

export type LeadEntrada = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;

export const eventoSchema = z.object({
  sid: z.string().regex(/^[a-zA-Z0-9-]{8,64}$/),
  evento: z.string().regex(/^[a-z_0-9]{3,40}$/),
  origem: z.string().max(40).optional().nullable(),
  dispositivo: z.enum(["mobile", "desktop"]).optional().nullable(),
  utm_source: utm,
  utm_campaign: utm,
  meta: z.record(z.string(), z.union([z.string().max(200), z.number(), z.boolean()])).optional().nullable(),
});

export const EVENTOS_PERMITIDOS = new Set([
  "visualizou_pagina",
  "clicou_cta_diagnostico",
  "clicou_whatsapp",
  "clicou_instagram",
  "clicou_linkedin",
  "clicou_tedx",
  "clicou_programas",
  "clicou_catalogo",
  "iniciou_diagnostico",
  "concluiu_diagnostico",
  "clicou_whatsapp_pos",
  "clicou_instagram_pos",
  "clicou_tedx_pos",
  "clicou_programas_pos",
]);
export const eventoPermitido = (e: string) => EVENTOS_PERMITIDOS.has(e) || /^respondeu_pergunta_[1-7]$/.test(e);
