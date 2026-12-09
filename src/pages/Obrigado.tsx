import { useEffect, useRef } from "react";
import { links, msgWhatsappPos, msgWhatsappPosPf, obrigado, seo } from "../content";
import { Coluna, Rodape, Topo } from "../components/Moldura";
import { ler } from "../armazenamento";
import { navegar } from "../rotas";
import { registrar } from "../medicao";
import { CHAVE_RESULTADO, type ResultadoSalvo } from "./Diagnostico";

const wa = (msg: string) => `https://wa.me/${links.whatsappNumber}?text=${encodeURIComponent(msg)}`;

export function Obrigado() {
  const res = ler<ResultadoSalvo | null>(CHAVE_RESULTADO, null);
  const h1 = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = seo.tituloObrigado;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    h1.current?.focus();
    return () => meta.remove();
  }, []);

  if (!res) {
    return (
      <Coluna>
        <Topo />
        <main className="flex flex-1 flex-col py-5">
          <h1 ref={h1} tabIndex={-1} className="mt-4 font-display text-[26px] font-bold outline-none">{obrigado.semResultado}</h1>
          <button className="btn btn-prim mt-4" onClick={() => navegar("/diagnostico")}>{obrigado.fazerDiagnostico}</button>
        </main>
        <Rodape />
      </Coluna>
    );
  }

  const nome = res.nome.trim().split(/\s+/)[0] ?? "";
  const empresa = res.empresa || obrigado.suaEmpresa;
  const chama = obrigado.chama[res.canal];
  const pelo = obrigado.pelo[res.canal];
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

  const telas = {
    quente: {
      titulo: obrigado.quente.titulo(nome),
      texto: obrigado.quente.texto(chama, empresa),
      botoes: [
        { rotulo: obrigado.quente.primario, href: wa(msgWhatsappPos(res.protocolo)), ev: "clicou_whatsapp_pos", cls: "btn-prim" },
        { rotulo: obrigado.quente.secundario, href: links.tedx, ev: "clicou_tedx_pos", cls: "btn-sec" },
      ],
    },
    morno: {
      titulo: obrigado.morno.titulo(),
      texto: obrigado.morno.texto(pelo),
      botoes: [
        { rotulo: obrigado.morno.primario, href: wa(msgWhatsappPos(res.protocolo)), ev: "clicou_whatsapp_pos", cls: "btn-prim" },
        { rotulo: obrigado.morno.secundario, href: links.programas, ev: "clicou_programas_pos", cls: "btn-sec" },
      ],
    },
    pf: {
      titulo: obrigado.pf.titulo(nome),
      texto: obrigado.pf.texto(pelo),
      botoes: [
        { rotulo: obrigado.pf.primario, href: wa(msgWhatsappPosPf(res.protocolo)), ev: "clicou_whatsapp_pos", cls: "btn-prim" },
        { rotulo: obrigado.pf.secundario, href: links.instagram, ev: "clicou_instagram_pos", cls: "btn-sec" },
      ],
    },
  }[res.segmento];

  return (
    <Coluna>
      <Topo />
      <main className="flex flex-1 flex-col py-5">
        <h1 ref={h1} tabIndex={-1} className="mb-2.5 mt-5.5 font-display text-[30px] font-bold leading-[1.15] outline-none">{telas.titulo}</h1>
        <p className="m-0 text-white/75">{telas.texto}</p>
        <p className="mb-1 mt-4 text-sm text-white/75">{obrigado.rotuloProtocolo}</p>
        <p className="m-0 mb-4.5 self-start rounded-lg bg-amarelo px-3 py-1.5 font-display text-[15px] font-bold text-navy">{res.protocolo}</p>
        <div className="grid gap-2.5">
          {telas.botoes.map((b) => (
            <a key={b.rotulo} className={`btn ${b.cls}`} href={b.href} {...ext} onClick={() => registrar(b.ev)}>{b.rotulo}</a>
          ))}
        </div>
        <button className="btn btn-sec mt-6" onClick={() => navegar("/")}>{obrigado.voltarInicio}</button>
      </main>
      <Rodape />
    </Coluna>
  );
}
