import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { diag, erros, intro, perguntas, PORTE_PF, rodape, seo, type Pergunta } from "../content";
import { Coluna, Topo } from "../components/Moldura";
import { apagar, gravar, ler } from "../armazenamento";
import { navegar } from "../rotas";
import { contexto, registrar } from "../medicao";
import { conversao } from "../terceiros";
import {
  erroCargo, erroDetalhe, erroEmail, erroEmpresa, erroNome, erroTelefone, mascaraTelefone, somenteDigitos,
} from "../../lib/validadores.js";

export interface Respostas {
  nome?: string;
  pf?: boolean;
  empresa?: string;
  cargo?: string;
  problema?: string[];
  detalhe_problema?: string;
  formato?: string[];
  ocasiao?: string;
  porte?: string;
  canal?: "whatsapp" | "email";
  whatsapp?: string;
  email?: string;
  consentimento?: boolean;
}

export interface ResultadoSalvo {
  protocolo: string;
  segmento: "quente" | "morno" | "pf";
  nome: string;
  empresa: string | null;
  canal: "whatsapp" | "email";
}

const CHAVE = "lb_diag";
export const CHAVE_RESULTADO = "lb_resultado";

/** Pergunta com a variação de pessoa física aplicada. */
const resolver = (p: Pergunta, pf: boolean): Pergunta => (pf && p.pf ? { ...p, ...p.pf } : p);

export function erroDaPergunta(p: Pergunta, r: Respostas): string {
  switch (p.tipo) {
    case "nome":
      return erroNome(r.nome ?? "");
    case "empresa":
      if (r.pf) return r.empresa ? erroEmpresa(r.empresa) : "";
      return erroEmpresa(r.empresa ?? "") || erroCargo(r.cargo ?? "");
    case "multi": {
      const v = (r[p.chave as "problema" | "formato"] ?? []) as string[];
      if (!v.length) return erros.escolhaPeloMenosUma;
      return p.detalhe ? erroDetalhe(r.detalhe_problema) : "";
    }
    case "unica":
      return r[p.chave as "ocasiao" | "porte"] ? "" : erros.escolhaUma;
    case "contato": {
      const e = (r.canal ?? "whatsapp") === "whatsapp" ? erroTelefone(r.whatsapp ?? "") : erroEmail(r.email ?? "");
      return e || (r.consentimento ? "" : erros.consentimento);
    }
  }
}

export function Diagnostico() {
  const salvo = ler<{ r: Respostas; passo: number; inicio: number }>(CHAVE, { r: {}, passo: -1, inicio: 0 });
  const [r, setR] = useState<Respostas>(salvo.r);
  const [passo, setPasso] = useState(salvo.passo); // -1 = introdução
  const [inicio, setInicio] = useState(salvo.inicio);
  const [tocado, setTocado] = useState(false);
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const hp = useRef<HTMLInputElement>(null);
  const enviandoRef = useRef(false);

  const lista = useMemo(() => perguntas.filter((p) => !(p.someNoPf && r.pf)).map((p) => resolver(p, !!r.pf)), [r.pf]);
  const total = lista.length;
  const atual = passo >= 0 ? lista[Math.min(passo, total - 1)] : null;

  useEffect(() => gravar(CHAVE, { r, passo, inicio }), [r, passo, inicio]);
  useEffect(() => {
    document.title = seo.tituloDiagnostico;
  }, []);

  const erro = atual ? erroDaPergunta(atual, r) : "";
  const mudar = (parcial: Partial<Respostas>) => {
    setAviso("");
    setR((v) => ({ ...v, ...parcial }));
  };

  const irPara = (n: number) => {
    setTocado(false);
    setAviso("");
    setPasso(n);
    window.scrollTo(0, 0);
  };

  async function enviar() {
    if (enviandoRef.current) return; // evita envio duplo (Enter + clique)
    enviandoRef.current = true;
    setEnviando(true);
    setAviso("");
    const c = contexto();
    const corpo = {
      ...r,
      pf: !!r.pf,
      porte: r.pf ? PORTE_PF : r.porte,
      canal: r.canal ?? "whatsapp",
      whatsapp: (r.canal ?? "whatsapp") === "whatsapp" ? somenteDigitos(r.whatsapp ?? "") : null,
      email: r.canal === "email" ? r.email : null,
      consentimento: true,
      utm_source: c.utm_source, utm_medium: c.utm_medium, utm_campaign: c.utm_campaign, utm_content: c.utm_content,
      origem: c.origem,
      dispositivo: c.dispositivo,
      _hp: hp.current?.value ?? "",
      _elapsed: inicio ? Date.now() - inicio : null, // sem início conhecido, o servidor não aplica o tempo mínimo
    };
    try {
      const resp = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
      const dados = await resp.json().catch(() => ({}));
      if (resp.status === 429) throw new Error(erros.rateLimit);
      if (!resp.ok || !dados.protocolo) throw new Error(erros.envio);
      const resultado: ResultadoSalvo = {
        protocolo: dados.protocolo,
        segmento: dados.segmento,
        nome: r.nome ?? "",
        empresa: r.empresa?.trim() || null,
        canal: r.canal ?? "whatsapp",
      };
      gravar(CHAVE_RESULTADO, resultado);
      apagar(CHAVE);
      registrar("concluiu_diagnostico", { segmento: dados.segmento });
      conversao();
      navegar("/obrigado");
    } catch (e) {
      setAviso(e instanceof Error ? e.message : erros.envio);
      enviandoRef.current = false;
      setEnviando(false);
    }
  }

  function avancar() {
    if (!atual) return;
    setTocado(true);
    if (erro || enviando) return;
    registrar(`respondeu_pergunta_${perguntas.findIndex((p) => p.chave === atual.chave) + 1}`);
    if (atual.tipo === "contato") void enviar();
    else irPara(passo + 1);
  }

  if (!atual) {
    return (
      <Coluna>
        <Topo />
        <main className="flex flex-1 flex-col py-5 pb-7">
          <p className="rotulo m-0 text-amarelo">{intro.badge}</p>
          <TituloFocado texto={intro.titulo} chave="intro" grande />
          <p className="m-0 text-white/75">{intro.texto}</p>
          <div className="mt-auto grid grid-cols-[1fr_2fr] gap-2.5 pt-6">
            <button className="btn btn-sec" onClick={() => navegar("/")}>{intro.voltar}</button>
            <button className="btn btn-prim" onClick={() => {
              registrar("iniciou_diagnostico");
              if (!inicio) setInicio(Date.now());
              irPara(0);
            }}>{intro.comecar}</button>
          </div>
        </main>
      </Coluna>
    );
  }

  const n = passo + 1;
  return (
    <Coluna>
      <Topo />
      <main className="flex flex-1 flex-col py-5 pb-7">
        <p className="rotulo m-0 text-amarelo">{diag.contador(n, total)}</p>
        <div className="mb-6.5 mt-2.5 h-1 overflow-hidden rounded bg-slate" role="progressbar" aria-label={diag.progressoAria} aria-valuemin={0} aria-valuemax={total} aria-valuenow={n}>
          <i className="block h-full bg-amarelo transition-[width] duration-250" style={{ width: `${(n / total) * 100}%` }} />
        </div>

        <form key={atual.chave + (r.pf ? "-pf" : "")} className="entra" noValidate onSubmit={(e) => { e.preventDefault(); avancar(); }}>
          <TituloFocado texto={atual.titulo} chave={atual.chave} foco={atual.tipo === "multi" || atual.tipo === "unica"} />
          {atual.dica && <p className="mb-4.5 mt-0 text-sm text-white/75">{atual.dica}</p>}
          <Campos p={atual} r={r} mudar={mudar} setTocado={setTocado} setAviso={setAviso} virouPf={() => {
            // Escolheu "Sou pessoa física" no porte: as perguntas 3 a 5 mudam de opções, então volta para a 3.
            setR((v) => ({ ...v, pf: true, porte: PORTE_PF, cargo: "", problema: undefined, formato: undefined, ocasiao: undefined }));
            irPara(perguntas.findIndex((p) => p.chave === "problema"));
            setAviso(diag.virouPf);
          }} />
          {atual.tipo === "contato" && (
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
              <label>{diag.honeypot}<input ref={hp} tabIndex={-1} autoComplete="off" name="_hp" /></label>
            </div>
          )}
          <p className="erro mb-0 mt-2.5 text-sm text-amarelo" role="alert">{aviso || (tocado ? erro : "")}</p>
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </form>

        <div className="mt-auto grid grid-cols-[1fr_2fr] gap-2.5 pt-6">
          <button className="btn btn-sec" onClick={() => irPara(passo - 1)}>{diag.voltar}</button>
          <button className="btn btn-prim" disabled={!!erro || enviando} onClick={avancar}>
            {atual.tipo === "contato" ? (enviando ? diag.enviando : diag.enviar) : diag.avancar}
          </button>
        </div>
      </main>
    </Coluna>
  );
}

function TituloFocado({ texto, chave, foco = true, grande = false }: { texto: string; chave: string; foco?: boolean; grande?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (foco) ref.current?.focus();
  }, [chave, foco]);
  return (
    <h1 ref={ref} tabIndex={-1} id="titulo-pergunta"
      className={`mb-2.5 font-display font-bold leading-[1.15] text-balance outline-none ${grande ? "mt-5.5 text-[30px]" : "mt-0 text-[26px]"}`}>
      {texto}
    </h1>
  );
}

interface CamposProps {
  p: Pergunta;
  r: Respostas;
  mudar: (v: Partial<Respostas>) => void;
  setTocado: (v: boolean) => void;
  setAviso: (v: string) => void;
  virouPf?: () => void;
}

function Campos({ p, r, mudar, setTocado, setAviso, virouPf }: CamposProps) {
  const rotulo = "mb-1.5 mt-3.5 block text-sm font-medium";
  const blur = () => setTocado(true);

  if (p.tipo === "nome")
    return (
      <>
        <label className={rotulo} htmlFor="nome">{diag.nomeRotulo}</label>
        <input id="nome" className="campo" type="text" autoComplete="name" autoFocus maxLength={120}
          placeholder={diag.nomePlaceholder} value={r.nome ?? ""} onChange={(e) => mudar({ nome: e.target.value })} onBlur={blur} />
      </>
    );

  if (p.tipo === "empresa")
    return (
      <>
        <label className={rotulo} htmlFor="empresa">{r.pf ? diag.empresaRotuloOpcional : diag.empresaRotulo}</label>
        <input id="empresa" className="campo" type="text" autoComplete="organization" autoFocus maxLength={120}
          value={r.empresa ?? ""} onChange={(e) => mudar({ empresa: e.target.value })} onBlur={blur} />
        {!r.pf && (
          <>
            <label className={rotulo} htmlFor="cargo">{diag.cargoRotulo}</label>
            <input id="cargo" className="campo" type="text" autoComplete="organization-title" maxLength={120}
              placeholder={diag.cargoPlaceholder} value={r.cargo ?? ""} onChange={(e) => mudar({ cargo: e.target.value })} onBlur={blur} />
          </>
        )}
        <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 text-sm text-white/75">
          <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-amarelo" checked={!!r.pf}
            onChange={(e) => {
              const pf = e.target.checked;
              // Troca de caminho: as respostas 3 a 5 mudam de opções, então são limpas.
              mudar({ pf, cargo: pf ? "" : r.cargo, porte: pf ? PORTE_PF : undefined, problema: undefined, formato: undefined, ocasiao: undefined });
            }} />
          <span>{diag.pfRotulo} <span className="opacity-80">{diag.pfDica}</span></span>
        </label>
      </>
    );

  if (p.tipo === "multi" || p.tipo === "unica")
    return <Opcoes p={p} r={r} mudar={mudar} setTocado={setTocado} setAviso={setAviso} virouPf={virouPf} />;

  // contato
  const canal = r.canal ?? "whatsapp";
  return (
    <>
      <RadioGrupo rotuloAria={diag.canalAria} colunas valores={["whatsapp", "email"]} rotulos={[diag.canais.whatsapp, diag.canais.email]}
        atual={canal} escolher={(v) => mudar({ canal: v as "whatsapp" | "email" })} />
      {canal === "whatsapp" ? (
        <>
          <label className={rotulo} htmlFor="contato">{diag.whatsappRotulo}</label>
          <input id="contato" className="campo" type="tel" inputMode="numeric" autoComplete="tel-national" autoFocus
            placeholder={diag.whatsappPlaceholder} value={mascaraTelefone(r.whatsapp ?? "")}
            onChange={(e) => mudar({ whatsapp: somenteDigitos(e.target.value) })} onBlur={blur} />
        </>
      ) : (
        <>
          <label className={rotulo} htmlFor="contato">{diag.emailRotulo}</label>
          <input id="contato" className="campo" type="email" inputMode="email" autoComplete="email" spellCheck={false} autoFocus maxLength={254}
            placeholder={diag.emailPlaceholder} value={r.email ?? ""} onChange={(e) => mudar({ email: e.target.value.trim() })} onBlur={blur} />
        </>
      )}
      <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 text-sm text-white/75">
        <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-amarelo" checked={!!r.consentimento}
          onChange={(e) => { setTocado(true); mudar({ consentimento: e.target.checked }); }} />
        <span>{diag.consentimento} <a href="/privacidade" target="_blank" rel="noopener" className="underline">{rodape.privacidade}</a></span>
      </label>
    </>
  );
}

function Opcoes({ p, r, mudar, setTocado, setAviso, virouPf }: CamposProps) {
  const opcoes = p.opcoes ?? [];
  if (p.tipo === "unica") {
    const chave = p.chave as "ocasiao" | "porte";
    return (
      <RadioGrupo rotuloAria={p.titulo} valores={opcoes} rotulos={opcoes} atual={r[chave]}
        escolher={(v) => {
          if (chave === "porte" && v === PORTE_PF && !r.pf && virouPf) return virouPf();
          setTocado(true);
          mudar({ [chave]: v });
        }} />
    );
  }
  const chave = p.chave as "problema" | "formato";
  const marcadas = r[chave] ?? [];
  const max = p.max ?? opcoes.length;
  const alternar = (o: string) => {
    setTocado(true);
    if (marcadas.includes(o)) return mudar({ [chave]: marcadas.filter((x) => x !== o) });
    if (marcadas.length >= max) return setAviso(erros.limite(max));
    mudar({ [chave]: [...marcadas, o] });
  };
  return (
    <>
      <div className="grid gap-2" role="group" aria-labelledby="titulo-pergunta">
        {opcoes.map((o) => (
          <button key={o} type="button" role="checkbox" aria-checked={marcadas.includes(o)} className="opcao" onClick={() => alternar(o)}>
            <span className="marca-check" />{o}
          </button>
        ))}
      </div>
      {p.detalhe && (
        <>
          <label className="mb-1.5 mt-3.5 block text-sm font-medium" htmlFor="detalhe">{p.detalhe.rotulo}</label>
          <textarea id="detalhe" className="campo min-h-[90px] resize-y" maxLength={400} placeholder={p.detalhe.placeholder}
            value={r.detalhe_problema ?? ""} onChange={(e) => mudar({ detalhe_problema: e.target.value })} onBlur={() => setTocado(true)} />
        </>
      )}
    </>
  );
}

function RadioGrupo({ rotuloAria, valores, rotulos, atual, escolher, colunas = false }: {
  rotuloAria: string; valores: readonly string[]; rotulos: readonly string[]; atual?: string; escolher: (v: string) => void; colunas?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idxAtual = Math.max(0, valores.indexOf(atual ?? ""));
  const tecla = (e: KeyboardEvent, i: number) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const j = (i + d + valores.length) % valores.length;
    escolher(valores[j]);
    refs.current[j]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={rotuloAria} className={`grid gap-2 ${colunas ? "grid-cols-2" : ""}`}>
      {valores.map((v, i) => (
        <button key={v} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" aria-checked={atual === v}
          tabIndex={i === idxAtual ? 0 : -1} className="opcao" onClick={() => escolher(v)} onKeyDown={(e) => tecla(e, i)}>
          <span className="marca-check" />{rotulos[i]}
        </button>
      ))}
    </div>
  );
}
