/** CSV com BOM (Excel abre com acentos) e proteção contra fórmulas (=, +, -, @). */
function celula(v: unknown): string {
  let s = Array.isArray(v) ? v.join(" · ") : v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function paraCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "﻿";
  const cols = Object.keys(rows[0]);
  const linhas = [cols.join(","), ...rows.map((r) => cols.map((c) => celula(r[c])).join(","))];
  return "﻿" + linhas.join("\r\n") + "\r\n";
}
