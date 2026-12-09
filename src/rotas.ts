import { useEffect, useState } from "react";

export type Rota = "/" | "/diagnostico" | "/obrigado" | "/privacidade";
const ROTAS: Rota[] = ["/", "/diagnostico", "/obrigado", "/privacidade"];

const normalizar = (p: string): Rota => {
  const limpo = p.replace(/\/+$/, "") || "/";
  return (ROTAS as string[]).includes(limpo) ? (limpo as Rota) : "/";
};

export function navegar(para: Rota): void {
  if (normalizar(location.pathname) !== para) history.pushState(null, "", para + location.search);
  window.dispatchEvent(new Event("rota"));
  window.scrollTo(0, 0);
}

export function useRota(): Rota {
  const [rota, setRota] = useState<Rota>(() => normalizar(location.pathname));
  useEffect(() => {
    const atualizar = () => setRota(normalizar(location.pathname));
    window.addEventListener("popstate", atualizar);
    window.addEventListener("rota", atualizar);
    return () => {
      window.removeEventListener("popstate", atualizar);
      window.removeEventListener("rota", atualizar);
    };
  }, []);
  return rota;
}
