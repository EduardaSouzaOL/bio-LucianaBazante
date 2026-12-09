import { useState } from "react";
import { cookies } from "../content";
import { escolhaCookies, salvarEscolha, temTerceiros } from "../terceiros";

/** Só aparece se houver GA4 ou Pixel configurado e a pessoa ainda não tiver escolhido. */
export function BannerCookies() {
  const [aberto, setAberto] = useState(() => temTerceiros && escolhaCookies() === null);
  if (!aberto) return null;
  const escolher = (e: "aceito" | "recusado") => { salvarEscolha(e); setAberto(false); };
  return (
    <div role="region" aria-label="Aviso de cookies" className="fixed inset-x-0 bottom-0 z-10 border-t border-white/15 bg-grafite px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-[480px] flex-col gap-3 text-sm">
        <p className="m-0">{cookies.texto}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <button className="btn btn-sec min-h-11" onClick={() => escolher("recusado")}>{cookies.recusar}</button>
          <button className="btn btn-prim min-h-11" onClick={() => escolher("aceito")}>{cookies.aceitar}</button>
        </div>
      </div>
    </div>
  );
}
