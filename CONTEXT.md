# Contexto do projeto

A spec completa e atualizada está no Figma: https://www.figma.com/spec/fQ13AITtysexbsBm1TljeM
O protótipo navegável aprovado: https://claude.ai/artifact/RHBuipRxWHLX2yRi1ydc5a

## Missão
bio.lubazante.com é a porta de entrada comercial do Instagram @lu.bazante (3.075 visitas ao perfil e 24 toques no link em 90 dias). O botão principal abre um diagnóstico de 1 minuto; as respostas vão para o Neon, geram um e-mail para lubazante.comercial@gmail.com e a pessoa recebe retorno pelo canal que escolher.

## Decisões tomadas depois do documento original (07/12/2026)
- Contato pelo WhatsApp **ou** por e-mail (campo `canal`). No canal e-mail, o aviso interno usa `reply_to` com o e-mail do lead.
- A pergunta 3 começa pelo sintoma ("Qual problema você está vendo hoje?") e pergunta o que está por trás dele, do jeito que a Lu aborda. A pergunta de tema saiu; o formato virou a pergunta 4.
- Pessoa física (mentoria individual) também é atendida: perguntas 3 a 5 têm versão própria, a de porte some (6 perguntas) e a tela final oferece WhatsApp.
- Regra de segmento: pf é avaliado antes de quente.
- Protocolo reinicia a cada mês; WhatsApp só celular com DDD válido; nome com pelo menos duas palavras.
- Banco: Neon Free via Vercel Marketplace (o Supabase Free pausa projetos parados).

## Tom (Brand Book Líder Biz)
Direto, técnico porém acessível, provocador com respeito. Sempre fiel à forma da Lu abordar: do sintoma para "o problema por trás do problema". Proibido: "hack", "fórmula secreta", "sucesso garantido", "desbloqueie", "mindset", promessas milagrosas. Teste: "Qualquer consultoria poderia ter escrito isso?"
