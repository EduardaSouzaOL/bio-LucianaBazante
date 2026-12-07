import { flags, home, links, marca } from "../content";
import { Coluna, Rodape, Topo } from "../components/Moldura";
import { Pontos } from "../components/Pontos";
import { IconeDoc, IconeInstagram, IconeLinkedin, IconePlay, IconePontos, IconeSeta, IconeWhatsapp } from "../components/Icones";
import { navegar } from "../rotas";
import { registrar } from "../medicao";

const wa = (msg: string) => `https://wa.me/${links.whatsappNumber}?text=${encodeURIComponent(msg)}`;

export function Home() {
  const icones = [
    { href: wa(links.whatsappMsgPadrao), rotulo: home.icones.whatsapp, Icone: IconeWhatsapp, ev: "clicou_whatsapp" },
    { href: links.instagram, rotulo: home.icones.instagram, Icone: IconeInstagram, ev: "clicou_instagram" },
    { href: links.linkedin, rotulo: home.icones.linkedin, Icone: IconeLinkedin, ev: "clicou_linkedin" },
  ];
  const cards = [
    { href: links.tedx, rotulo: home.cards.tedx, Icone: IconePlay, ev: "clicou_tedx" },
    { href: links.programas, rotulo: home.cards.programas, Icone: IconePontos, ev: "clicou_programas" },
    { href: links.catalogo2027, rotulo: home.cards.catalogo, Icone: IconeDoc, ev: "clicou_catalogo" }, // escondido enquanto for null
  ].filter((c): c is typeof c & { href: string } => Boolean(c.href));

  return (
    <Coluna>
      <Topo />
      <main>
        <section className="relative pb-5 pt-9 text-center">
          <Pontos />
          <div className="relative">
            <div className="mx-auto mb-4.5 h-[132px] w-[132px] rounded-full border-2 border-dourado p-1">
              {/* PENDENTE: foto oficial da Lu no palco em public/lu.jpg */}
              <img src="/lu.jpg" alt={marca.fotoAlt} width={240} height={240} fetchPriority="high" className="h-full w-full rounded-full bg-slate object-cover" />
            </div>
            <p className="rotulo m-0 flex flex-col items-center gap-2 text-[11px] text-white/75">
              <span className="rounded-full bg-amarelo px-2.5 py-0.5 font-bold tracking-wider text-navy">{home.badgeTedx}</span>
              {home.badge}
            </p>
            <h1 className="mb-2.5 mt-3.5 font-display text-[40px] font-extrabold leading-[1.05] max-[340px]:text-[34px]">{marca.nome}</h1>
            <p className="mx-auto my-0 max-w-[34ch] text-balance text-white/75">
              <b className="font-semibold text-white">{home.fraseDestaque}</b> {home.frase}
            </p>
          </div>
        </section>

        <nav aria-label={home.contatosAria} className="mb-4 mt-5.5 grid grid-cols-3 gap-2.5">
          {icones.map(({ href, rotulo, Icone, ev }) => (
            <a key={rotulo} href={href} target="_blank" rel="noopener noreferrer" onClick={() => registrar(ev)}
              className="flex min-h-11 flex-col items-center gap-1.5 rounded-[14px] bg-slate px-1.5 py-3.5 text-[13px] text-white no-underline">
              <Icone className="h-6 w-6" />
              {rotulo}
              <span className="sr-only">{home.abreEmNovaAba}</span>
            </a>
          ))}
        </nav>

        <button className="btn btn-prim flex-col gap-0.5 p-4.5" onClick={() => { registrar("clicou_cta_diagnostico"); navegar("/diagnostico"); }}>
          {home.cta}
          <small className="font-sans text-[13px] font-medium opacity-95">{home.ctaSub}</small>
        </button>

        <div className="my-4 grid gap-2.5">
          {cards.map(({ href, rotulo, Icone, ev }) => (
            <a key={rotulo} href={href} target="_blank" rel="noopener noreferrer" onClick={() => registrar(ev)}
              className="flex items-center gap-3.5 rounded-[14px] bg-slate p-4 font-medium text-white no-underline">
              <Icone className="h-5.5 w-5.5 flex-none text-amarelo" />
              <span className="flex-1">{rotulo}<span className="sr-only"> {home.abreEmNovaAba}</span></span>
              <IconeSeta className="h-4.5 w-4.5 flex-none text-white/75" />
            </a>
          ))}
        </div>

        {flags.showStats && (
          <dl className="m-0 grid grid-cols-3 gap-2 border-y border-white/15 py-4 text-center">
            {home.stats.map((s) => (
              <div key={s.rotulo}>
                <dd className="m-0 font-display text-xl font-bold text-amarelo">{s.valor}</dd>
                <dt className="text-xs text-white/75">{s.rotulo}</dt>
              </div>
            ))}
          </dl>
        )}
      </main>
      <Rodape />
    </Coluna>
  );
}
