-- ════════════════════════════════════════════════════════════════════
--  BoraSamuca — Esquema do banco (PostgreSQL / Supabase)
--  Visitantes (anon): leem SOMENTE conteúdo publicado.
--  Administradores ativos: leem e escrevem tudo.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";

-- ─── Tipos ──────────────────────────────────────────────────────────
do $$ begin
  create type status_conteudo as enum ('publicado', 'rascunho');
exception when duplicate_object then null; end $$;

do $$ begin
  create type tipo_categoria as enum ('destino', 'artigo');
exception when duplicate_object then null; end $$;

-- ─── Administradores ────────────────────────────────────────────────
-- Cada administrador é um usuário do Supabase Auth (auth.users).
create table if not exists public.administradores (
  id          uuid primary key references auth.users(id) on delete cascade,
  nome        text not null,
  email       text not null unique,
  permissoes  text[] not null default array['admin'],
  status      text not null default 'ativo' check (status in ('ativo', 'inativo')),
  data_criacao timestamptz not null default now()
);

-- Função usada pelas políticas: o usuário atual é um admin ativo?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.administradores
    where id = auth.uid() and status = 'ativo'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ─── Categorias ─────────────────────────────────────────────────────
create table if not exists public.categorias (
  id        text primary key default gen_random_uuid()::text,
  nome      text not null check (char_length(nome) between 2 and 80),
  slug      text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  descricao text,
  icone     text not null default 'pin',
  ordem     integer not null default 0,
  status    status_conteudo not null default 'publicado',
  tipo      tipo_categoria not null default 'destino',
  unique (tipo, slug)
);

-- ─── Destinos ───────────────────────────────────────────────────────
create table if not exists public.destinos (
  id                text primary key default gen_random_uuid()::text,
  nome              text not null check (char_length(nome) between 3 and 160),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  descricao         text not null default '',
  resumo            text not null default '' check (char_length(resumo) <= 220),
  cidade            text not null,
  estado            char(2) not null,
  pais              text not null default 'Brasil',
  latitude          double precision check (latitude between -90 and 90),
  longitude         double precision check (longitude between -180 and 180),
  endereco          text,
  categoria_id      text references public.categorias(id) on update cascade on delete restrict,
  experiencias      text[] not null default '{}',
  imagem_principal  jsonb,                       -- { url, alt, credito }
  galeria           jsonb not null default '[]', -- [{ url, alt, credito }]
  informacoes_uteis jsonb not null default '{}', -- campos opcionais
  destaque          boolean not null default false,
  destaque_ordem    integer not null default 0,
  demo              boolean not null default false,
  status            status_conteudo not null default 'rascunho',
  info_verificada_em date,
  data_criacao      timestamptz not null default now(),
  data_atualizacao  timestamptz not null default now()
);
create index if not exists destinos_status_idx on public.destinos (status);
create index if not exists destinos_categoria_idx on public.destinos (categoria_id);
create index if not exists destinos_estado_cidade_idx on public.destinos (estado, cidade);
create index if not exists destinos_destaque_idx on public.destinos (destaque, destaque_ordem) where destaque;

-- ─── Rotas ──────────────────────────────────────────────────────────
create table if not exists public.rotas (
  id                       text primary key default gen_random_uuid()::text,
  nome                     text not null,
  slug                     text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  descricao                text not null default '',
  origem                   text not null,
  destino                  text not null,
  origem_coord             jsonb,                      -- { lat, lng }
  destino_coord            jsonb,                      -- { lat, lng }
  distancia_km             numeric(8,1) check (distancia_km > 0),
  duracao_estimada         text,
  estado                   char(2) not null,
  regiao                   text,
  tipo_de_percurso         text,
  experiencia              text,
  condicoes_estrada        text,
  condicoes_atualizadas_em date,
  recomendacoes            text,
  pontos_de_parada         jsonb not null default '[]', -- [{ nome, tipo, descricao, latitude, longitude }]
  imagem                   jsonb,
  coordenadas              jsonb not null default '[]', -- traçado [{ lat, lng }]
  destaque                 boolean not null default false,
  demo                     boolean not null default false,
  status                   status_conteudo not null default 'rascunho',
  data_criacao             timestamptz not null default now(),
  data_atualizacao         timestamptz not null default now(),
  -- Não publicar condição de estrada sem data da informação
  constraint condicoes_com_data check (condicoes_estrada is null or condicoes_atualizadas_em is not null)
);
create index if not exists rotas_status_idx on public.rotas (status);
create index if not exists rotas_estado_idx on public.rotas (estado);

-- ─── Artigos ────────────────────────────────────────────────────────
create table if not exists public.artigos (
  id               text primary key default gen_random_uuid()::text,
  titulo           text not null,
  subtitulo        text,
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  resumo           text not null default '',
  conteudo         text not null default '',   -- HTML (sanitizado no frontend)
  imagem_de_capa   jsonb,
  categoria_id     text references public.categorias(id) on update cascade on delete restrict,
  autor            text not null default 'Equipe BoraSamuca',
  destaque         boolean not null default false,
  demo             boolean not null default false,
  status           status_conteudo not null default 'rascunho',
  data_publicacao  timestamptz,
  data_atualizacao timestamptz not null default now()
);
create index if not exists artigos_status_pub_idx on public.artigos (status, data_publicacao desc);
create index if not exists artigos_categoria_idx on public.artigos (categoria_id);

-- ─── Configurações (linha única id = 'config') ──────────────────────
create table if not exists public.configuracoes (
  id                     text primary key default 'config' check (id = 'config'),
  nome_do_projeto        text not null default 'BoraSamuca',
  descricao              text not null default '',
  slogan                 text not null default '',
  sobre                  text not null default '',
  objetivo               text not null default '',
  logo                   text,
  redes_sociais          jsonb not null default '{}',
  informacoes_de_contato jsonb not null default '{}',
  politica_privacidade   text not null default '',
  termos_de_uso          text not null default '',
  creditos               text not null default '',
  home_artigos           text[] not null default '{}',
  home_rotas             text[] not null default '{}'
);

-- ─── data_atualizacao automática ────────────────────────────────────
create or replace function public.touch_updated()
returns trigger language plpgsql as $$
begin new.data_atualizacao = now(); return new; end $$;

drop trigger if exists destinos_touch on public.destinos;
create trigger destinos_touch before update on public.destinos for each row execute function public.touch_updated();
drop trigger if exists rotas_touch on public.rotas;
create trigger rotas_touch before update on public.rotas for each row execute function public.touch_updated();
drop trigger if exists artigos_touch on public.artigos;
create trigger artigos_touch before update on public.artigos for each row execute function public.touch_updated();

-- ════════════════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY
-- ════════════════════════════════════════════════════════════════════
alter table public.administradores enable row level security;
alter table public.categorias      enable row level security;
alter table public.destinos        enable row level security;
alter table public.rotas           enable row level security;
alter table public.artigos         enable row level security;
alter table public.configuracoes   enable row level security;

-- Administradores: cada admin vê o próprio registro; só admins gerenciam.
-- (O primeiro administrador é criado pelo SQL Editor, ver README.)
drop policy if exists adm_self_read on public.administradores;
create policy adm_self_read on public.administradores for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists adm_manage on public.administradores;
create policy adm_manage on public.administradores for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Conteúdo: leitura pública apenas do que está publicado; admins veem tudo.
do $$
declare t text;
begin
  foreach t in array array['categorias','destinos','rotas','artigos'] loop
    execute format('drop policy if exists %1$s_public_read on public.%1$s', t);
    execute format('create policy %1$s_public_read on public.%1$s for select to anon, authenticated using (status = ''publicado'' or public.is_admin())', t);
    execute format('drop policy if exists %1$s_admin_insert on public.%1$s', t);
    execute format('create policy %1$s_admin_insert on public.%1$s for insert to authenticated with check (public.is_admin())', t);
    execute format('drop policy if exists %1$s_admin_update on public.%1$s', t);
    execute format('create policy %1$s_admin_update on public.%1$s for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('drop policy if exists %1$s_admin_delete on public.%1$s', t);
    execute format('create policy %1$s_admin_delete on public.%1$s for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists config_public_read on public.configuracoes;
create policy config_public_read on public.configuracoes for select to anon, authenticated using (true);
drop policy if exists config_admin_write on public.configuracoes;
create policy config_admin_write on public.configuracoes for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Visitantes nunca escrevem: remove privilégios de escrita do papel anon.
revoke insert, update, delete, truncate on all tables in schema public from anon;

-- ════════════════════════════════════════════════════════════════════
--  STORAGE: bucket público "media" (leitura pública, escrita só admin)
-- ════════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/webp','image/jpeg','image/png','image/svg+xml'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects for select to anon, authenticated using (bucket_id = 'media');
drop policy if exists media_admin_insert on storage.objects;
create policy media_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- Linha de configuração padrão
insert into public.configuracoes (id) values ('config') on conflict (id) do nothing;
