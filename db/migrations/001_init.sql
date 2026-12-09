-- Link na bio da Lu Bazante: tabelas iniciais.

create table if not exists leads (
  id               bigserial primary key,
  protocolo        text unique not null,
  criado_em        timestamptz not null default now(),
  nome             text not null,
  empresa          text,
  cargo            text,
  problema         text[] not null,
  detalhe_problema text,
  formato          text[] not null,
  ocasiao          text not null,
  porte            text not null,
  canal            text not null check (canal in ('whatsapp','email')),
  whatsapp         text,
  email            text,
  segmento         text not null check (segmento in ('quente','morno','pf')),
  consentimento    boolean not null,
  utm_source       text, utm_medium text, utm_campaign text, utm_content text,
  origem           text,
  dispositivo      text,
  status           text not null default 'novo'
                   check (status in ('novo','contatado','reuniao','proposta','fechado','perdido')),
  email_enviado    boolean not null default false,
  constraint contato_preenchido check (
    (canal = 'whatsapp' and whatsapp is not null) or (canal = 'email' and email is not null)
  )
);
create index if not exists leads_criado_em_idx on leads (criado_em desc);

create table if not exists eventos (
  id           bigserial primary key,
  criado_em    timestamptz not null default now(),
  sid          text not null,
  evento       text not null,
  origem       text, dispositivo text, utm_source text, utm_campaign text,
  meta         jsonb
);
create index if not exists eventos_evento_criado_em_idx on eventos (evento, criado_em);

-- Rate limit: 5 envios por IP a cada 10 minutos. Guarda só um hash do IP.
create table if not exists rate_limit (
  ip_hash    text not null,
  criado_em  timestamptz not null default now()
);
create index if not exists rate_limit_ip_idx on rate_limit (ip_hash, criado_em);

-- Contador do protocolo LB-AAMM-NNNN, reiniciado a cada mês.
create table if not exists protocolo_seq (
  mes     text primary key,
  ultimo  integer not null
);

-- Funil: quantas sessões chegaram a cada etapa (útil para ver onde as pessoas desistem).
create or replace view funil as
select evento, count(distinct sid) as sessoes
from eventos
where criado_em > now() - interval '30 days'
group by evento
order by sessoes desc;
