import type { ReactNode } from "react";
import { marca, rodape, links } from "../content";
import { navegar } from "../rotas";

export function Topo() {
  return (
    <header className="flex items-center justify-between border-b border-white/15 py-4 text-sm">
      <a href="/" onClick={(e) => { e.preventDefault(); navegar("/"); }} className="flex items-center gap-2.5 font-display font-bold text-white no-underline">
        {/* PENDENTE: monograma oficial em public/marca.svg */}
        <img src="/marca.svg" alt={marca.monogramaAlt} width={32} height={32} className="h-8 w-8" />
        {marca.nome}
      </a>
      <span className="text-white/75">{marca.handle}</span>
    </header>
  );
}

export function Rodape() {
  return (
    <footer className="mt-auto grid gap-1.5 pb-6 pt-7 text-center text-[13px] text-white/75">
      <a href={`mailto:${links.email}`} className="underline">{links.email}</a>
      <a href="/privacidade" onClick={(e) => { e.preventDefault(); navegar("/privacidade"); }} className="underline">{rodape.privacidade}</a>
      <span>{marca.assinatura}</span>
    </footer>
  );
}

export function Coluna({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-5 max-[340px]:px-3.5">{children}</div>;
}
