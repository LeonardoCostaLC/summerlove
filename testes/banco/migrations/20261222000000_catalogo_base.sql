create extension if not exists pgcrypto;

create table public.summerlove_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  telefone text,
  papel text not null default 'cliente' check (papel in ('admin', 'cliente')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.summerlove_categorias (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  slug text not null unique,
  ordem integer not null default 0,
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint summerlove_categorias_nome_nao_vazio check (length(trim(nome)) > 0)
);

create table public.summerlove_produtos (
  id uuid primary key default gen_random_uuid(),
  categoria_id uuid references public.summerlove_categorias (id) on delete set null,
  nome text not null,
  slug text not null unique,
  descricao text not null default '',
  preco_centavos integer not null check (preco_centavos >= 0),
  preco_promocional_centavos integer check (preco_promocional_centavos >= 0),
  status text not null default 'rascunho'
    check (status in ('rascunho', 'publicado', 'pausado', 'arquivado')),
  peso_gramas integer check (peso_gramas is null or peso_gramas >= 0),
  destaque boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint summerlove_produtos_nome_nao_vazio check (length(trim(nome)) > 0),
  constraint summerlove_produtos_promocao_menor_ou_igual check (
    preco_promocional_centavos is null or preco_promocional_centavos <= preco_centavos
  )
);

create table public.summerlove_produto_imagens (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references public.summerlove_produtos (id) on delete cascade,
  caminho_storage text not null,
  ordem integer not null default 0,
  texto_alternativo text not null default '',
  created_at timestamptz not null default now(),
  constraint summerlove_produto_imagens_caminho_nao_vazio check (length(trim(caminho_storage)) > 0),
  unique (produto_id, ordem)
);

create table public.summerlove_variacoes (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references public.summerlove_produtos (id) on delete cascade,
  tamanho text,
  cor text,
  sku text unique,
  estoque integer not null default 0 check (estoque >= 0),
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint summerlove_variacoes_opcao_nao_vazia check (
    tamanho is null or length(trim(tamanho)) > 0
  )
);

create index summerlove_produtos_categoria_id_idx on public.summerlove_produtos (categoria_id);
create index summerlove_produtos_status_idx on public.summerlove_produtos (status);
create index summerlove_produto_imagens_produto_ordem_idx on public.summerlove_produto_imagens (produto_id, ordem);
create index summerlove_variacoes_produto_id_idx on public.summerlove_variacoes (produto_id);
