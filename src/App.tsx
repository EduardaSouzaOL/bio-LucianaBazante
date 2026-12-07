import { useEffect } from "react";
import { seo } from "./content";
import { useRota } from "./rotas";
import { registrar } from "./medicao";
import { carregarTerceiros } from "./terceiros";
import { BannerCookies } from "./components/BannerCookies";
import { Home } from "./pages/Home";
import { Diagnostico } from "./pages/Diagnostico";
import { Obrigado } from "./pages/Obrigado";
import { Privacidade } from "./pages/Privacidade";

export function App() {
  const rota = useRota();

  useEffect(() => {
    registrar("visualizou_pagina");
    carregarTerceiros();
  }, []);

  useEffect(() => {
    if (rota === "/") document.title = seo.titulo;
    if (rota === "/privacidade") document.title = seo.tituloPrivacidade;
  }, [rota]);

  return (
    <>
      {rota === "/" && <Home />}
      {rota === "/diagnostico" && <Diagnostico />}
      {rota === "/obrigado" && <Obrigado />}
      {rota === "/privacidade" && <Privacidade />}
      <BannerCookies />
    </>
  );
}
