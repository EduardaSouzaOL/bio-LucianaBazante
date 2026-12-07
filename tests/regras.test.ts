import { describe, expect, it } from "vitest";
import { erroEmail, erroEmpresa, erroNome, erroTelefone, mascaraTelefone } from "../lib/validadores";
import { calcularSegmento } from "../lib/segmento";
import { anoMes, formatarProtocolo, PROTOCOLO_RE } from "../lib/protocolo";
import { origemPorReferrer, resolverOrigem, dispositivoPorUA } from "../lib/origem";
import { paraCsv } from "../lib/csv";
import { tokenValido } from "../lib/http";

describe("validadores", () => {
  it("nome exige nome e sobrenome, só letras", () => {
    expect(erroNome("Maria Souza")).toBe("");
    expect(erroNome("José d'Ávila Neto")).toBe("");
    expect(erroNome("Maria")).not.toBe("");
    expect(erroNome("Maria 123")).not.toBe("");
    expect(erroNome("M S")).not.toBe("");
  });
  it("empresa recusa link", () => {
    expect(erroEmpresa("Grupo Exemplo")).toBe("");
    expect(erroEmpresa("www.exemplo.com.br")).not.toBe("");
    expect(erroEmpresa("A")).not.toBe("");
  });
  it("telefone: celular com DDD válido, sem repetição ou sequência", () => {
    expect(erroTelefone("(81) 99848-4911")).toBe("");
    expect(erroTelefone("81 3333-4444")).not.toBe(""); // fixo / incompleto
    expect(erroTelefone("20999998888")).not.toBe(""); // DDD 20 não existe
    expect(erroTelefone("81911111111")).not.toBe(""); // repetição
    expect(erroTelefone("81901234567")).not.toBe(""); // sequência
    expect(erroTelefone("81812345678")).not.toBe(""); // não começa com 9
  });
  it("máscara", () => {
    expect(mascaraTelefone("81998484911")).toBe("(81) 99848-4911");
    expect(mascaraTelefone("819")).toBe("(81) 9");
  });
  it("e-mail", () => {
    expect(erroEmail("nome@empresa.com.br")).toBe("");
    expect(erroEmail("nome@")).not.toBe("");
    expect(erroEmail("")).not.toBe("");
    expect(erroEmail("a b@c.com")).not.toBe("");
  });
});

describe("segmento", () => {
  const base = { formato: ["Workshop"], ocasiao: "SIPAT", empresa: "X" };
  it("quente por porte", () => {
    expect(calcularSegmento({ ...base, porte: "101 a 500" })).toBe("quente");
    expect(calcularSegmento({ ...base, porte: "Mais de 500" })).toBe("quente");
  });
  it("21 a 100 depende de ter data", () => {
    expect(calcularSegmento({ ...base, porte: "21 a 100" })).toBe("quente");
    expect(calcularSegmento({ ...base, porte: "21 a 100", ocasiao: "Ainda sem data" })).toBe("morno");
  });
  it("morno para até 20", () => expect(calcularSegmento({ ...base, porte: "Até 20" })).toBe("morno"));
  it("pf vem antes de quente", () => {
    expect(calcularSegmento({ ...base, porte: "Sou pessoa física" })).toBe("pf");
    expect(calcularSegmento({ ...base, porte: "Mais de 500", pf: true })).toBe("pf");
    expect(calcularSegmento({ formato: ["Mentoria executiva"], ocasiao: "SIPAT", porte: "Até 20", empresa: "" })).toBe("pf");
    expect(calcularSegmento({ formato: ["Mentoria executiva"], ocasiao: "SIPAT", porte: "Até 20", empresa: "X" })).toBe("morno");
  });
});

describe("protocolo", () => {
  it("LB-AAMM-NNNN no fuso de Recife", () => {
    // 1º de janeiro, 01:00 UTC = 31/12 22:00 em Recife
    expect(anoMes(new Date("2027-01-01T01:00:00Z"))).toBe("2612");
    expect(formatarProtocolo("2612", 42)).toBe("LB-2612-0042");
    expect(PROTOCOLO_RE.test("LB-2612-0042")).toBe(true);
  });
});

describe("origem", () => {
  it("referrer", () => {
    expect(origemPorReferrer("https://l.instagram.com/?u=x")).toBe("instagram");
    expect(origemPorReferrer("https://www.linkedin.com/feed")).toBe("linkedin");
    expect(origemPorReferrer("https://www.google.com.br/")).toBe("google");
    expect(origemPorReferrer("")).toBe("direto");
  });
  it("utm vence referrer", () => {
    expect(resolverOrigem({ utm_source: "ig" }, "https://google.com")).toBe("instagram");
  });
  it("dispositivo", () => {
    expect(dispositivoPorUA("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Instagram")).toBe("mobile");
    expect(dispositivoPorUA("Mozilla/5.0 (Windows NT 10.0)")).toBe("desktop");
  });
});

describe("csv e token", () => {
  it("escapa aspas e neutraliza fórmulas", () => {
    const csv = paraCsv([{ nome: '=HYPERLINK("x")', obs: 'a "b", c', lista: ["x", "y"] }]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toContain(`"a ""b"", c"`);
    expect(csv).toContain("x · y");
    expect(csv.startsWith("﻿")).toBe(true);
  });
  it("token", () => {
    expect(tokenValido("abcdefghijklmnop", "abcdefghijklmnop")).toBe(true);
    expect(tokenValido("abcdefghijklmnoX", "abcdefghijklmnop")).toBe(false);
    expect(tokenValido("curto", "curto")).toBe(false);
    expect(tokenValido(undefined, "abcdefghijklmnop")).toBe(false);
  });
});
