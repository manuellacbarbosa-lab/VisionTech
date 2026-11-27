-- =====================================================
-- VisionTech - estrutura do banco (rode no SQL Editor)
-- Seguro de rodar mais de uma vez.
-- =====================================================

-- PRODUTOS ------------------------------------------------
create table if not exists public."Produtos" (
  id bigint generated always as identity primary key
);

-- Conserta a coluna quantidade (estava como date): recria como inteiro
alter table public."Produtos" drop column if exists quantidade;
alter table public."Produtos" add column quantidade integer not null default 0;

alter table public."Produtos" add column if not exists nome          text not null default '';
alter table public."Produtos" add column if not exists lote          text;
alter table public."Produtos" add column if not exists categoria     text;
alter table public."Produtos" add column if not exists validade      date;
alter table public."Produtos" add column if not exists qualidade     text[] not null default '{}';
alter table public."Produtos" add column if not exists foto          text;
alter table public."Produtos" add column if not exists data_cadastro timestamptz not null default now();

-- RECEITAS ------------------------------------------------
create table if not exists public."Receitas" (
  id bigint generated always as identity primary key
);

alter table public."Receitas" add column if not exists titulo           text not null default '';
alter table public."Receitas" add column if not exists rendimento       text;
alter table public."Receitas" add column if not exists ingredientes     text;
alter table public."Receitas" add column if not exists preparo          text;
alter table public."Receitas" add column if not exists data_cadastro    timestamptz not null default now();
alter table public."Receitas" add column if not exists data_atualizacao timestamptz not null default now();

-- DONO DOS DADOS -------------------------------------------
-- Cada linha pertence ao usuário que a criou (preenchido automaticamente).
alter table public."Produtos" add column if not exists user_id uuid
  default auth.uid() references auth.users(id) on delete cascade;
alter table public."Receitas" add column if not exists user_id uuid
  default auth.uid() references auth.users(id) on delete cascade;

create index if not exists produtos_user_id_idx on public."Produtos"(user_id);
create index if not exists receitas_user_id_idx on public."Receitas"(user_id);

-- PERMISSÕES (RLS): cada usuário só enxerga e altera o que é dele ----
alter table public."Produtos" enable row level security;
alter table public."Receitas" enable row level security;

-- remove as políticas abertas da versão anterior
drop policy if exists "acesso_total_produtos" on public."Produtos";
drop policy if exists "acesso_total_receitas" on public."Receitas";
drop policy if exists "produtos_do_usuario" on public."Produtos";
drop policy if exists "receitas_do_usuario" on public."Receitas";

create policy "produtos_do_usuario" on public."Produtos"
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "receitas_do_usuario" on public."Receitas"
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Linhas antigas (criadas antes do login) ficam com user_id nulo e invisíveis.
-- Para apagá-las:  delete from public."Receitas" where user_id is null;
--                  delete from public."Produtos" where user_id is null;
