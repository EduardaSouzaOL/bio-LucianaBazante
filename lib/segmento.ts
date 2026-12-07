import { OCASIAO_SEM_DATA, PORTE_PF } from "../src/content.js";

export type Segmento = "quente" | "morno" | "pf";

export interface DadosSegmento {
  pf?: boolean;
  empresa?: string | null;
  formato: readonly string[];
  ocasiao: string;
  porte: string;
}

const MENTORIAS = new Set(["Mentoria executiva", "Mentoria individual"]);

/**
 * Regra (spec, seção 6), com pessoa física avaliada primeiro:
 * pf     = porte "Sou pessoa física" OU só uma mentoria, sem empresa
 * quente = porte 101–500 ou 500+ OU (21–100 e ocasião com data)
 * morno  = o restante
 */
export function calcularSegmento(d: DadosSegmento): Segmento {
  const semEmpresa = !d.empresa || !d.empresa.trim();
  const soMentoria = d.formato.length === 1 && MENTORIAS.has(d.formato[0]);
  if (d.pf || d.porte === PORTE_PF || (soMentoria && semEmpresa)) return "pf";
  if (d.porte === "101 a 500" || d.porte === "Mais de 500") return "quente";
  if (d.porte === "21 a 100" && d.ocasiao !== OCASIAO_SEM_DATA) return "quente";
  return "morno";
}
