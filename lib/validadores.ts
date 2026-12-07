/** Regras de validação usadas no navegador e no servidor. */
import { erros } from "../src/content.js";

const LETRAS = "A-Za-zÀ-ÖØ-öø-ÿ'’-";
const NOME_RE = new RegExp(`^[${LETRAS}]{2,}(\\s+[${LETRAS}]+)*\\s+[${LETRAS}]{2,}$`);

export const DDDS = new Set(
  "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" "),
);

export const limparEspacos = (v: string) => v.replace(/\s+/g, " ").trim();

export function erroNome(v: string): string {
  return NOME_RE.test(limparEspacos(v)) ? "" : erros.nome;
}

export const temLink = (v: string) => /https?:|www\.|\.(com|net|org|br|io)\b/i.test(v);

export function erroEmpresa(v: string): string {
  const e = limparEspacos(v);
  if (e.length < 2) return erros.empresa;
  if (temLink(e)) return erros.empresaLink;
  return "";
}

export function erroCargo(v: string): string {
  const c = limparEspacos(v);
  if (c.length < 2) return erros.cargo;
  if (temLink(c)) return erros.empresaLink;
  return "";
}

export const somenteDigitos = (v: string) => String(v ?? "").replace(/\D/g, "").slice(0, 11);

export function mascaraTelefone(v: string): string {
  const d = somenteDigitos(v);
  if (d.length === 0) return "";
  if (d.length < 3) return `(${d}`;
  if (d.length < 8) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Celular brasileiro: DDD válido + 9 + 8 dígitos, sem repetição nem sequência. */
export function erroTelefone(v: string): string {
  const d = somenteDigitos(v);
  if (d.length < 11) return erros.telIncompleto;
  if (!DDDS.has(d.slice(0, 2))) return erros.telDdd;
  if (d[2] !== "9") return erros.telCelular;
  const n = d.slice(3);
  if (/^(\d)\1+$/.test(n) || "0123456789".includes(n) || "9876543210".includes(n)) return erros.telInvalido;
  return "";
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

export function erroEmail(v: string): string {
  const e = String(v ?? "").trim();
  if (!e) return erros.emailVazio;
  if (e.length > 254 || !EMAIL_RE.test(e)) return erros.emailInvalido;
  return "";
}

export function erroDetalhe(v: string | undefined): string {
  if (!v) return "";
  const t = v.trim();
  if (t.length > 0 && t.length < 10) return erros.detalheCurto;
  return "";
}
