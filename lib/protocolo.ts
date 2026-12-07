/** Protocolo LB-AAMM-NNNN. O contador reinicia todo mês (tabela protocolo_seq). */

/** Ano e mês no fuso de Recife, no formato AAMM. */
export function anoMes(data: Date): string {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Recife",
    year: "2-digit",
    month: "2-digit",
  }).formatToParts(data);
  const ano = partes.find((p) => p.type === "year")!.value;
  const mes = partes.find((p) => p.type === "month")!.value;
  return `${ano}${mes}`;
}

export function formatarProtocolo(aamm: string, seq: number): string {
  return `LB-${aamm}-${String(seq).padStart(4, "0")}`;
}

export const PROTOCOLO_RE = /^LB-\d{4}-\d{4,}$/;
