create table public.summerlove_regras_frete (
  id uuid primary key default gen_random_uuid(),
  uf text not null unique check (uf in (
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
    'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
    'SP', 'SE', 'TO'
  )),
  valor_centavos integer not null check (valor_centavos >= 0),
  prazo_minimo_dias integer not null check (prazo_minimo_dias >= 0),
  prazo_maximo_dias integer not null check (prazo_maximo_dias >= prazo_minimo_dias),
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.summerlove_pedidos (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  cliente_id uuid references auth.users (id) on delete set null,
  token_consulta_hash text unique,
  chave_idempotencia text not null unique,
  status text not null default 'aguardando_pagamento'
    check (status in ('aguardando_pagamento', 'pago', 'em_preparo', 'enviado', 'entregue', 'cancelado', 'expirado')),
  status_pagamento text not null default 'pendente'
    check (status_pagamento in ('pendente', 'aprovado', 'recusado', 'estornado')),
  subtotal_centavos integer not null check (subtotal_centavos >= 0),
  frete_centavos integer not null check (frete_centavos >= 0),
  total_centavos integer not null check (total_centavos = subtotal_centavos + frete_centavos),
  metodo_entrega text,
  codigo_rastreio text,
  nome_contato text,
  email_contato text,
  telefone_contato text,
  endereco_entrega jsonb not null default '{}'::jsonb,
  provedor_pagamento text,
  pagamento_externo_id text unique,
  url_redirect_pagamento text,
  status_pagamento_sessao text default 'pendente'
    check (status_pagamento_sessao in ('pendente', 'confirmado', 'cancelado', 'expirado')),
  expira_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.summerlove_pedido_itens (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.summerlove_pedidos (id) on delete restrict,
  variacao_id uuid references public.summerlove_variacoes (id) on delete set null,
  quantidade integer not null check (quantidade > 0),
  produto_nome text not null,
  variacao_tamanho text,
  variacao_cor text,
  preco_unitario_centavos integer not null check (preco_unitario_centavos >= 0),
  created_at timestamptz not null default now()
);

create index summerlove_pedidos_cliente_created_idx on public.summerlove_pedidos (cliente_id, created_at desc);
create index summerlove_pedidos_status_created_idx on public.summerlove_pedidos (status, created_at desc);
create index summerlove_pedido_itens_pedido_idx on public.summerlove_pedido_itens (pedido_id);

alter table public.summerlove_regras_frete enable row level security;
alter table public.summerlove_pedidos enable row level security;
alter table public.summerlove_pedido_itens enable row level security;

grant select on public.summerlove_regras_frete to anon, authenticated;
grant insert, update, delete on public.summerlove_regras_frete to authenticated;
grant select, update on public.summerlove_pedidos to authenticated;
grant select on public.summerlove_pedido_itens to authenticated;

create policy "summerlove_regras_frete_read_active_or_admin"
on public.summerlove_regras_frete for select to anon, authenticated
using (ativa or (select public.summerlove_is_admin()));

create policy "summerlove_regras_frete_admin_manage"
on public.summerlove_regras_frete for all to authenticated
using ((select public.summerlove_is_admin()))
with check ((select public.summerlove_is_admin()));

create policy "summerlove_pedidos_read_owner_or_admin"
on public.summerlove_pedidos for select to authenticated
using (cliente_id = (select auth.uid()) or (select public.summerlove_is_admin()));

create policy "summerlove_pedidos_admin_update"
on public.summerlove_pedidos for update to authenticated
using ((select public.summerlove_is_admin()))
with check ((select public.summerlove_is_admin()));

create policy "summerlove_pedido_itens_read_owner_or_admin"
on public.summerlove_pedido_itens for select to authenticated
using (
  exists (
    select 1
    from public.summerlove_pedidos p
    where p.id = summerlove_pedido_itens.pedido_id
      and (p.cliente_id = (select auth.uid()) or (select public.summerlove_is_admin()))
  )
);
