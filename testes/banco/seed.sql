insert into public.summerlove_categorias (nome, slug, ordem, ativa)
values
  ('Vestidos', 'vestidos', 1, true),
  ('Blusas', 'blusas', 2, true),
  ('Acessórios', 'acessorios', 3, true)
on conflict (slug) do update set
  nome = excluded.nome,
  ordem = excluded.ordem,
  ativa = excluded.ativa;

insert into public.summerlove_produtos (
  categoria_id, nome, slug, descricao, preco_centavos, status, peso_gramas, destaque
)
select c.id, v.nome, v.slug, v.descricao, v.preco_centavos, 'publicado', v.peso_gramas, v.destaque
from (values
  ('vestidos', 'Vestido Aurora', 'vestido-aurora', 'Produto fictício para validar o catálogo.', 18990, 350, true),
  ('blusas', 'Blusa Brisa', 'blusa-brisa', 'Produto fictício para validar o catálogo.', 8990, 180, false)
) as v(categoria_slug, nome, slug, descricao, preco_centavos, peso_gramas, destaque)
join public.summerlove_categorias c on c.slug = v.categoria_slug
on conflict (slug) do update set
  categoria_id = excluded.categoria_id,
  nome = excluded.nome,
  descricao = excluded.descricao,
  preco_centavos = excluded.preco_centavos,
  status = excluded.status,
  peso_gramas = excluded.peso_gramas,
  destaque = excluded.destaque;

insert into public.summerlove_variacoes (produto_id, tamanho, sku, estoque, ativa)
select p.id, v.tamanho, v.sku, v.estoque, true
from (values
  ('vestido-aurora', 'M', 'DEMO-AURORA-M', 5),
  ('blusa-brisa', 'U', 'DEMO-BRISA-U', 8)
) as v(produto_slug, tamanho, sku, estoque)
join public.summerlove_produtos p on p.slug = v.produto_slug
on conflict (sku) do update set
  produto_id = excluded.produto_id,
  tamanho = excluded.tamanho,
  estoque = excluded.estoque,
  ativa = excluded.ativa;
