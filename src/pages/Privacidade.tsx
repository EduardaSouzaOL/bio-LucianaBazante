import { useEffect, useRef } from "react";
import { privacidade } from "../content";
import { Coluna, Rodape, Topo } from "../components/Moldura";

export function Privacidade() {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => h1.current?.focus(), []);
  return (
    <Coluna>
      <Topo />
      <main className="py-5">
        {/* PENDENTE: REVISÃO DA LU */}
        <p className="rotulo m-0 text-amarelo">{privacidade.rotulo}</p>
        <h1 ref={h1} tabIndex={-1} className="mb-4 mt-4 font-display text-[28px] font-bold leading-tight outline-none">{privacidade.titulo}</h1>
        {privacidade.secoes.map((s) => (
          <section key={s.titulo} className="mb-4">
            <h2 className="m-0 mb-1 font-display text-base font-bold">{s.titulo}</h2>
            <p className="m-0 text-[15px] text-white/80">{s.texto}</p>
          </section>
        ))}
        <button className="btn btn-sec mt-4" onClick={() => history.length > 1 ? history.back() : location.assign("/")}>{privacidade.voltar}</button>
      </main>
      <Rodape />
    </Coluna>
  );
}
