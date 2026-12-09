/**
 * TODOS os textos, links e perguntas da página ficam aqui.
 * Componentes e API importam deste arquivo; nada de texto solto nos componentes.
 * Este arquivo não pode importar React: ele também é usado pelas funções em /api.
 */

export const links = {
  whatsappNumber: "5581998484911",
  // "Vim do Instagram" é proposital: conta quantos contatos chegam por esse canal. Não remover.
  whatsappMsgPadrao:
    "Olá, Lu! Vim do Instagram e quero falar sobre uma palestra ou treinamento para minha empresa.",
  instagram: "https://www.instagram.com/lu.bazante/",
  linkedin: "https://www.linkedin.com/in/lubazante",
  tedx: "https://www.youtube.com/watch?v=sgi5pUEfEX4",
  programas: "https://lubazante.com/#programas",
  catalogo2027: null as string | null, // PENDENTE: PDF do catálogo de palestras 2027
  email: "lubazante.comercial@gmail.com",
} as const;

export const flags = {
  // PENDENTE: a Lu precisa confirmar os números (portfólio diz +500 palestras, auditoria do Instagram diz +300).
  showStats: false,
};

export const marca = {
  nome: "Lu Bazante",
  handle: "@lu.bazante",
  assinatura: "Líder Biz – Transformação Organizacional. Por Lu Bazante.",
  // PENDENTE: substituir pelos arquivos oficiais (public/lu.jpg e public/marca.svg).
  fotoAlt: "Lu Bazante no palco, durante uma palestra",
  monogramaAlt: "Monograma LB",
};

export const home = {
  badgeTedx: "TEDx",
  badge: "Palestras · Treinamentos · Mentorias",
  fraseDestaque: "O problema por trás do problema.",
  frase: "Palestras e treinamentos para empresas que querem resolver o problema certo.",
  icones: { whatsapp: "WhatsApp", instagram: "Instagram", linkedin: "LinkedIn" },
  contatosAria: "Contatos",
  cta: "Quero levar a Lu para minha empresa →",
  ctaSub: "Diagnóstico de 1 minuto. A gente te responde no WhatsApp ou por e-mail.",
  cards: { tedx: "Assista à palestra no TEDx", programas: "Conheça os programas", catalogo: "Catálogo de palestras 2027 (PDF)" },
  stats: [
    { valor: "+3.000", rotulo: "pessoas impactadas" },
    { valor: "+1.000", rotulo: "treinamentos" },
    { valor: "+500", rotulo: "palestras" },
  ],
  abreEmNovaAba: "(abre em nova aba)",
};

export const rodape = {
  privacidade: "Política de Privacidade",
};

export const intro = {
  badge: "1 min · Diagnóstico · 7 perguntas",
  titulo: "Me conta sobre a sua equipe.",
  texto:
    "Antes de falar de palestra, quero entender o que está acontecendo na sua empresa. Leva cerca de 1 minuto. Depois a nossa equipe lê suas respostas e te procura no WhatsApp ou por e-mail, como você preferir.",
  comecar: "Começar →",
  voltar: "← Voltar",
};

/* ---------- Opções do diagnóstico (usadas também na validação do servidor) ---------- */

export const PROBLEMAS_EMPRESA = [
  "O procedimento existe, mas ninguém segue",
  "O mesmo erro volta depois de cada correção",
  "Bons técnicos viraram líderes e não sabem conduzir pessoas",
  "Todo mundo ocupado, e o que importa não anda",
  "As áreas não conversam: ruído, retrabalho e culpa",
  "Vem mudança (auditoria, NR-1, ESG, IA) e a equipe não está pronta",
  "O planejamento é feito, mas não sai do papel",
  "Outro",
] as const;

export const PROBLEMAS_PF = [
  "Virei líder e ainda não sei conduzir pessoas",
  "Muita responsabilidade e pouco tempo para o que importa",
  "Domino o técnico, mas não consigo me fazer entender",
  "Quero crescer na carreira e não sei por onde começar",
  "Vem mudança (auditoria, NR-1, ESG, IA) e preciso me preparar",
  "Outro",
] as const;

export const FORMATOS_EMPRESA = [
  "Palestra (abertura, encerramento, convenção)",
  "Treinamento para equipe",
  "Workshop",
  "Mentoria executiva",
  "Consultoria / diagnóstico",
  "Ainda não sei",
] as const;

export const FORMATOS_PF = ["Mentoria individual", "Curso ou treinamento aberto", "Ainda não sei"] as const;

export const OCASIOES_EMPRESA = [
  "SIPAT",
  "Semana da Qualidade / Meio Ambiente",
  "Planejamento 2027 / kickoff",
  "Convenção ou evento interno",
  "Programa contínuo de desenvolvimento",
  "Ainda sem data",
] as const;

export const OCASIOES_PF = ["Agora", "Nos próximos 3 meses", "Ainda estou pesquisando"] as const;

export const PORTES = ["Até 20", "21 a 100", "101 a 500", "Mais de 500", "Sou pessoa física"] as const;
export const PORTE_PF = "Sou pessoa física";
export const OCASIAO_SEM_DATA = "Ainda sem data";

export const CANAIS = ["whatsapp", "email"] as const;

/* ---------- Perguntas ---------- */

export type TipoPergunta = "nome" | "empresa" | "multi" | "unica" | "contato";

export interface Pergunta {
  chave: "nome" | "empresa" | "problema" | "formato" | "ocasiao" | "porte" | "contato";
  tipo: TipoPergunta;
  titulo: string;
  dica?: string;
  max?: number;
  opcoes?: readonly string[];
  detalhe?: { rotulo: string; placeholder: string };
  /** Versão para pessoa física (mentoria individual). */
  pf?: Partial<Pick<Pergunta, "titulo" | "dica" | "opcoes" | "detalhe">>;
  /** Esconde a pergunta no caminho de pessoa física. */
  someNoPf?: boolean;
}

export const perguntas: Pergunta[] = [
  { chave: "nome", tipo: "nome", titulo: "Qual é o seu nome completo?" },
  { chave: "empresa", tipo: "empresa", titulo: "Onde você trabalha e qual é o seu cargo?" },
  {
    chave: "problema",
    tipo: "multi",
    max: 2,
    titulo: "Qual problema você está vendo hoje?",
    dica: "Escolha até 2. Comece pelo sintoma, o que aparece no dia a dia. A causa a gente investiga junto.",
    opcoes: PROBLEMAS_EMPRESA,
    detalhe: {
      rotulo: "E o que você acha que está por trás dele? (opcional)",
      placeholder: "Ex.: o procedimento foi escrito pela qualidade, mas ninguém da operação participou.",
    },
    pf: {
      titulo: "Qual problema você está vivendo hoje?",
      opcoes: PROBLEMAS_PF,
      detalhe: {
        rotulo: "E o que você acha que está por trás dele? (opcional)",
        placeholder: "Ex.: fui promovida e continuo fazendo o trabalho da equipe em vez de liderar.",
      },
    },
  },
  {
    chave: "formato",
    tipo: "multi",
    max: 2,
    titulo: "E que formato você imagina?",
    dica: "Escolha até 2. Se ainda não sabe, tudo bem: o formato vem depois de entender o problema.",
    opcoes: FORMATOS_EMPRESA,
    pf: { opcoes: FORMATOS_PF },
  },
  {
    chave: "ocasiao",
    tipo: "unica",
    titulo: "Isso é para qual momento?",
    opcoes: OCASIOES_EMPRESA,
    pf: { titulo: "Quando você quer começar?", opcoes: OCASIOES_PF },
  },
  {
    chave: "porte",
    tipo: "unica",
    titulo: "Quantas pessoas trabalham na empresa?",
    dica: "Ajuda a indicar o formato certo para a realidade de vocês.",
    opcoes: PORTES,
    someNoPf: true,
  },
  {
    chave: "contato",
    tipo: "contato",
    titulo: "Por onde prefere que a gente te responda?",
    dica: "A equipe da Lu lê suas respostas antes de falar com você.",
  },
];

export const diag = {
  contador: (n: number, total: number) =>
    `Pergunta ${String(n).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
  progressoAria: "Progresso do diagnóstico",
  voltar: "← Voltar",
  avancar: "Avançar →",
  enviar: "Enviar respostas",
  enviando: "Enviando…",
  nomeRotulo: "Nome completo",
  nomePlaceholder: "Nome e sobrenome",
  empresaRotulo: "Empresa",
  empresaRotuloOpcional: "Empresa (opcional)",
  cargoRotulo: "Cargo",
  cargoPlaceholder: "Ex.: Coordenadora de RH",
  pfRotulo: "Sou pessoa física",
  pfDica: "(sem empresa, buscando desenvolvimento individual)",
  canalAria: "Canal de retorno",
  canais: { whatsapp: "WhatsApp", email: "E-mail" },
  whatsappRotulo: "WhatsApp com DDD",
  whatsappPlaceholder: "(81) 99999-9999",
  emailRotulo: "E-mail",
  emailPlaceholder: "nome@empresa.com.br",
  consentimento:
    "Autorizo a Líder Biz a usar estes dados para entrar em contato comigo sobre esta solicitação.",
  honeypot: "Não preencha este campo",
  virouPf: "Como é para você, ajustamos as próximas perguntas para mentoria individual.",
};

export const erros = {
  nome: "Escreva nome e sobrenome, só com letras.",
  empresa: "Escreva o nome da empresa.",
  empresaLink: "Escreva só o nome da empresa, sem link.",
  cargo: "Conte qual é o seu cargo.",
  escolhaUma: "Escolha uma opção.",
  escolhaPeloMenosUma: "Escolha pelo menos uma opção.",
  limite: (max: number) => `Você pode escolher até ${max} opções. Desmarque uma para trocar.`,
  detalheCurto: "Se quiser detalhar, use pelo menos 10 caracteres.",
  telIncompleto: "Digite o DDD e os 9 dígitos do celular.",
  telDdd: "Esse DDD não existe. Confira os dois primeiros números.",
  telCelular: "Use um número de celular, que começa com 9 depois do DDD.",
  telInvalido: "Esse número não parece válido. Confira, por favor.",
  emailVazio: "Digite o seu e-mail.",
  emailInvalido: "Confira o e-mail: falta o @ ou o domínio (ex.: nome@empresa.com.br).",
  consentimento: "Marque a autorização para podermos te responder.",
  rateLimit: "Recebemos muitos envios daqui em pouco tempo. Espere alguns minutos e tente de novo.",
  envio: "Não conseguimos enviar agora. Confira sua conexão e tente de novo.",
};

export const msgWhatsappPos = (protocolo: string) =>
  `Olá, Lu! Vim do Instagram e acabei de fazer o diagnóstico (protocolo ${protocolo}).`;
export const msgWhatsappPosPf = (protocolo: string) =>
  `Olá, Lu! Vim do Instagram, fiz o diagnóstico (protocolo ${protocolo}) e tenho interesse em mentoria individual.`;

export const obrigado = {
  rotuloProtocolo: "Seu protocolo",
  voltarInicio: "Voltar ao início",
  semResultado: "Não encontramos o seu diagnóstico nesta aba.",
  fazerDiagnostico: "Fazer o diagnóstico",
  chama: { whatsapp: "te chama no WhatsApp", email: "te escreve por e-mail" },
  pelo: { whatsapp: "no WhatsApp", email: "por e-mail" },
  quente: {
    titulo: (nome: string) => `Recebi, ${nome}.`,
    texto: (chama: string, empresa: string) =>
      `Em até 1 dia útil alguém da equipe da Lu ${chama} para entender melhor o que está acontecendo na ${empresa}.`,
    primario: "Quer agilizar? Chame agora no WhatsApp",
    secundario: "Enquanto isso, veja a Lu no palco do TEDx",
  },
  morno: {
    titulo: () => "Obrigada por compartilhar.",
    texto: (pelo: string) =>
      `Vamos ler suas respostas e te procurar ${pelo} com um caminho que cabe na realidade da sua empresa.`,
    primario: "Chamar no WhatsApp",
    secundario: "Conheça os programas",
  },
  pf: {
    titulo: (nome: string) => `Obrigada, ${nome}.`,
    texto: (pelo: string) =>
      `A Lu também acompanha pessoas, não só empresas. A equipe vai ler suas respostas e te procurar ${pelo} para entender o seu momento e ver se a mentoria individual faz sentido agora.`,
    primario: "Quer agilizar? Chame agora no WhatsApp",
    secundario: "Enquanto isso, siga a Lu no Instagram",
  },
  suaEmpresa: "sua empresa",
};

export const cookies = {
  texto: "Usamos cookies de medição (Google Analytics e Meta) para entender de onde vêm as visitas. Você aceita?",
  aceitar: "Aceitar",
  recusar: "Agora não",
};

// PENDENTE: REVISÃO DA LU. Texto simples; precisa da aprovação dela antes de publicar.
export const privacidade = {
  rotulo: "Pendente revisão da Lu",
  titulo: "Política de Privacidade",
  secoes: [
    {
      titulo: "Quem cuida dos seus dados",
      texto: "A Líder Biz – Transformação Organizacional, empresa da Lu Bazante, é a responsável pelos dados enviados nesta página.",
    },
    {
      titulo: "O que coletamos",
      texto: "Nome, empresa, cargo, as respostas do diagnóstico e o seu WhatsApp ou e-mail. Também registramos, sem identificar você, de onde veio a visita (por exemplo, Instagram) e se o acesso foi pelo celular ou computador.",
    },
    {
      titulo: "Para que usamos",
      texto: "Só para responder à sua solicitação e conversar sobre palestras, treinamentos ou mentoria. Não vendemos nem repassamos os seus dados.",
    },
    {
      titulo: "Onde ficam e por quanto tempo",
      texto: "As respostas ficam guardadas no Neon (banco de dados) e passam pelo Resend (envio do aviso por e-mail para a nossa equipe). Guardamos por até 24 meses.",
    },
    {
      titulo: "Cookies",
      texto: "Ferramentas de medição de terceiros (Google Analytics e Meta) só são carregadas se você aceitar no aviso de cookies.",
    },
    {
      titulo: "Como pedir a exclusão",
      texto: `Escreva para ${links.email} pedindo a exclusão. Respondemos em até 15 dias.`,
    },
  ],
  voltar: "← Voltar",
};

export const seo = {
  titulo: "Lu Bazante (@lu.bazante) | Link na bio",
  tituloDiagnostico: "Diagnóstico | Lu Bazante",
  tituloObrigado: "Obrigada | Lu Bazante",
  tituloPrivacidade: "Política de Privacidade | Lu Bazante",
};
