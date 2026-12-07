# bio.lubazante.com

Link na bio do Instagram **@lu.bazante**. A página leva a um diagnóstico de 1 minuto. Cada resposta fica salva no banco (Neon), gera um e-mail para a equipe comercial (Resend), e a pessoa escolhe receber o retorno pelo WhatsApp ou por e-mail.

- Spec completa: [Figma](https://www.figma.com/spec/fQ13AITtysexbsBm1TljeM) (fonte da verdade) e [CONTEXT.md](CONTEXT.md).
- Stack: Vite + React + TypeScript + Tailwind v4, funções em `/api` na Vercel, Neon Postgres, Resend, zod.

## Rodar no computador

```bash
npm install
npm run dev        # http://localhost:5173 (as rotas /api só funcionam com `vercel dev`)
npm test           # testes de regras, API e marca
npm run build && npm run size   # build + confere a meta de 120 KB de JS
```

Para testar com a API de verdade: `npm i -g vercel`, `vercel link`, `vercel env pull .env` e `vercel dev`.

## Publicar, passo a passo

### 1. Projeto na Vercel
1. Entre em [vercel.com](https://vercel.com) e clique em **Add New → Project**.
2. Importe o repositório `EduardaSouzaOL/bio-LucianaBazante`. A Vercel detecta o Vite sozinha.
3. Clique em **Deploy**. O primeiro deploy sobe a página; o diagnóstico só funciona depois dos passos 2 a 4.

### 2. Banco de dados (Neon, plano Free)
1. No projeto da Vercel, abra **Storage → Create Database → Neon** (Marketplace) e escolha o plano **Free**, região **São Paulo (gru1)** se disponível.
2. Conecte o banco ao projeto. A variável `DATABASE_URL` entra sozinha em Production, Preview e Development.
3. Rode a migração uma vez, no seu computador:
   ```bash
   vercel env pull .env          # baixa o DATABASE_URL para o .env (que não vai para o git)
   npm run migrate
   ```
   Ela cria as tabelas `leads`, `eventos`, `rate_limit`, `protocolo_seq` e a visão `funil`. Pode rodar de novo sem problema: só aplica o que falta.

**Onde ver os leads:** Vercel → Storage → (banco) → **Open in Neon** → **Tables → leads**. Dá para filtrar e mudar a coluna `status` (novo, contatado, reuniao, proposta, fechado, perdido). Para planilha: `https://bio.lubazante.com/api/leads.csv?token=SEU_ADMIN_TOKEN`. O funil (onde as pessoas desistem) fica na visão `funil`.

### 3. E-mail (Resend, plano Free)
1. Crie a conta em [resend.com](https://resend.com) **com o e-mail lubazante.comercial@gmail.com**. Sem domínio verificado, o Resend só entrega para o dono da conta, e é justamente esse o destinatário.
2. Em **API Keys**, crie uma chave com permissão **Sending access**.
3. Quando houver acesso ao DNS de `lubazante.com`: em **Domains**, adicione o domínio, crie os registros SPF e DKIM que o Resend mostrar e troque `LEAD_FROM` para `Diagnóstico Lu Bazante <diagnostico@lubazante.com>`.

### 4. Variáveis de ambiente
Na Vercel, **Settings → Environment Variables** (modelo em [.env.example](.env.example)):

| Variável | Valor |
|---|---|
| `DATABASE_URL` | Já preenchida pelo Neon |
| `RESEND_API_KEY` | A chave do passo 3 |
| `LEAD_NOTIFY_TO` | `lubazante.comercial@gmail.com` |
| `LEAD_FROM` | `onboarding@resend.dev` (até verificar o domínio) |
| `ADMIN_TOKEN` | Um texto longo e aleatório (`openssl rand -hex 24`). Protege o CSV |
| `VITE_GA4_ID` | Opcional. Vazio = Google Analytics desligado |
| `VITE_META_PIXEL_ID` | Opcional. Vazio = Pixel desligado |

Depois de salvar, faça **Redeploy**. As variáveis `VITE_*` só valem depois de um novo build.

### 5. Subdomínio bio.lubazante.com
1. Na Vercel, **Settings → Domains → Add** `bio.lubazante.com`.
2. No DNS de `lubazante.com`, crie um registro **CNAME** `bio` → `cname.vercel-dns.com` (a Vercel mostra o valor exato).
3. Link que vai na bio do Instagram:
   `https://bio.lubazante.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio`

### 6. Teste final (critérios de aceite)
- Faça um diagnóstico de verdade pelo celular, dentro do Instagram (iOS e Android). Confira se a linha aparece em `leads` e se o e-mail chega em menos de 1 minuto.
- Toque nos botões de WhatsApp: o app deve abrir com a mensagem pronta.
- Recarregue no meio do diagnóstico: as respostas continuam lá.

## Como funciona

- **Textos**: todos em [`src/content.ts`](src/content.ts). Nenhum texto fica solto nos componentes.
- **Segmento** (quente, morno, pf) e **protocolo** `LB-AAMM-NNNN` são calculados no servidor ([`lib/segmento.ts`](lib/segmento.ts), [`lib/protocolo.ts`](lib/protocolo.ts)).
- **Antispam**: honeypot `_hp`, tempo mínimo de 4 s (os dois respondem 200 sem gravar) e no máximo 5 envios por IP a cada 10 min (429). O IP é guardado só como hash.
- **Se o Resend cair**, o lead continua salvo, a pessoa vê a tela de obrigado e o erro vai para os logs da Vercel (`email_enviado = false`).
- **Medição**: UTMs e origem pelo referrer, eventos de funil em `/api/event` (`respondeu_pergunta_N` mostra onde as pessoas param). GA4 e Pixel só carregam com ID configurado **e** aceite no banner.
- **Neon para agentes**: `.mcp.json` (MCP do Neon com login por OAuth, sem chave no git) e skills em `.claude/skills`.

## Pendências antes de publicar

Todas marcadas com `PENDENTE` no código:

1. Aprovação da Lu.
2. Foto oficial da Lu no palco (`public/lu.jpg`, hoje um marcador) e monograma LB oficial (`public/marca.svg`, hoje um marcador).
3. Imagem de compartilhamento `public/og-image.jpg` (hoje provisória, sem a foto).
4. Confirmar os números (+300 ou +500 palestras) antes de ligar `flags.showStats` em `src/content.ts`.
5. PDF do catálogo 2027 (`links.catalogo2027`; o card fica escondido enquanto for `null`).
6. Acesso ao DNS de lubazante.com (subdomínio e domínio no Resend).
7. Revisão da Política de Privacidade pela Lu (`privacidade` em `src/content.ts`).
8. Decisão de voz: a Lu em primeira pessoa ("Recebi", "quero entender") ou a equipe.
