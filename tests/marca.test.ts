import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import * as conteudo from "../src/content";

const PALETA = new Set(["#051123", "#ffffff", "#fff", "#deac6c", "#fdd14a", "#e6105d", "#2d3c52", "#20252d"]);
const arquivos = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? arquivos(join(dir, f)) : [join(dir, f)]));

describe("marca", () => {
  it("nenhuma cor fora da paleta no front-end", () => {
    const fora: string[] = [];
    for (const f of arquivos("src").filter((f) => /\.(tsx?|css)$/.test(f))) {
      for (const m of readFileSync(f, "utf8").match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) ?? [])
        if (!PALETA.has(m.toLowerCase())) fora.push(`${f}: ${m}`);
    }
    expect(fora).toEqual([]);
  });

  it("textos sem as palavras proibidas do Brand Book", () => {
    const texto = JSON.stringify(conteudo, (_k, v) => (typeof v === "function" ? v.toString() : v)).toLowerCase();
    for (const p of ["hack", "fórmula secreta", "sucesso garantido", "desbloqueie", "mindset"]) expect(texto).not.toContain(p);
  });

  it("a mensagem padrão do WhatsApp mantém 'Vim do Instagram'", () => {
    expect(conteudo.links.whatsappMsgPadrao).toContain("Vim do Instagram");
  });
});
