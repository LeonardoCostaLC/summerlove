import type { Categoria, Produto, ProdutoImagem } from '../../tipos/database';

export type OrdenacaoCatalogo = 'recentes' | 'menor-preco' | 'maior-preco';

export interface ItemCatalogo {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  precoCentavos: number;
  categoriaId: string | null;
  categoriaNome: string;
  imageUrl: string | null;
  alt: string;
  demo?: boolean;
  tag?: string;
}

export const itensDemonstracao: ItemCatalogo[] = [
  { id: 'demo-1', slug: 'saida-de-praia-demo', nome: 'Saída de praia em renda', descricao: 'Branco · leve e delicada', precoCentavos: 18990, categoriaId: 'demo-praia', categoriaNome: 'Moda praia', imageUrl: '/demo/look-1.jpg', alt: 'Look branco de verão da vitrine demonstrativa', demo: true, tag: 'Mais amada' },
  { id: 'demo-2', slug: 'conjunto-resort-demo', nome: 'Conjunto resort', descricao: 'Textura especial · off-white', precoCentavos: 21990, categoriaId: 'demo-looks', categoriaNome: 'Looks leves', imageUrl: '/demo/look-2.jpg', alt: 'Conjunto claro de verão da vitrine demonstrativa', demo: true, tag: 'Novidade' },
  { id: 'demo-3', slug: 'vestido-para-brindar-demo', nome: 'Vestido para brindar', descricao: 'Branco · feito para a noite', precoCentavos: 24990, categoriaId: 'demo-noite', categoriaNome: 'Para sair', imageUrl: '/demo/look-3.jpg', alt: 'Vestido branco de noite da vitrine demonstrativa', demo: true, tag: 'Summer mood' },
  { id: 'demo-4', slug: 'look-leve-de-verao-demo', nome: 'Look leve de verão', descricao: 'Renda · edição especial', precoCentavos: 19990, categoriaId: 'demo-looks', categoriaNome: 'Looks leves', imageUrl: '/demo/look-4.jpg', alt: 'Look de verão da vitrine demonstrativa', demo: true, tag: 'Escolha da loja' },
];

export function filtrarCatalogo(items: ItemCatalogo[], search: string, categoryId: string, sort: OrdenacaoCatalogo): ItemCatalogo[] {
  const term = search.trim().toLocaleLowerCase('pt-BR');
  const filtered = items.filter(item => {
    const inCategory = !categoryId || item.categoriaId === categoryId;
    const haystack = `${item.nome} ${item.descricao} ${item.categoriaNome}`.toLocaleLowerCase('pt-BR');
    return inCategory && (!term || haystack.includes(term));
  });
  return [...filtered].sort((a, b) => {
    if (sort === 'menor-preco') return a.precoCentavos - b.precoCentavos || a.nome.localeCompare(b.nome, 'pt-BR');
    if (sort === 'maior-preco') return b.precoCentavos - a.precoCentavos || a.nome.localeCompare(b.nome, 'pt-BR');
    return 0;
  });
}

// The table client is deliberately structural so catalog access stays scoped to Summer Love.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CatalogClient = { from: (table: string) => any; storage: any };

export async function carregarCatalogoPublico(client: CatalogClient): Promise<{ items: ItemCatalogo[]; categories: Categoria[] }> {
  const [productsResult, categoriesResult] = await Promise.all([
    client.from('summerlove_produtos').select('*').eq('status', 'publicado').order('created_at', { ascending: false }),
    client.from('summerlove_categorias').select('*').eq('ativa', true).order('ordem').order('nome'),
  ]);
  if (productsResult.error || categoriesResult.error) throw new Error('catalog-load-failed');

  const products = (productsResult.data ?? []) as Produto[];
  const categories = (categoriesResult.data ?? []) as Categoria[];
  if (!products.length) return { items: [], categories };

  const imagesResult = await client.from('summerlove_produto_imagens').select('*')
    .in('produto_id', products.map(product => product.id)).order('ordem');
  const images = imagesResult.error ? [] : (imagesResult.data ?? []) as ProdutoImagem[];
  const imagePaths = images.map(image => image.caminho_storage);
  const signedResult = imagePaths.length
    ? await client.storage.from('summerlove-produto-imagens').createSignedUrls(imagePaths, 3600)
    : { data: [], error: null };
  const signedUrls = new Map<string, string>();
  if (!signedResult.error) {
    images.forEach((image, index) => {
      const url = signedResult.data?.[index]?.signedUrl;
      if (url) signedUrls.set(image.caminho_storage, url);
    });
  }
  const firstImage = new Map<string, ProdutoImagem>();
  images.forEach(image => { if (!firstImage.has(image.produto_id)) firstImage.set(image.produto_id, image); });
  const activeCategories = new Map(categories.map(category => [category.id, category.nome]));

  return {
    categories,
    items: products.filter(product => product.status === 'publicado').map(product => {
      const image = firstImage.get(product.id);
      return {
        id: product.id,
        slug: product.slug,
        nome: product.nome,
        descricao: product.descricao,
        precoCentavos: product.preco_promocional_centavos ?? product.preco_centavos,
        categoriaId: product.categoria_id && activeCategories.has(product.categoria_id) ? product.categoria_id : null,
        categoriaNome: product.categoria_id ? activeCategories.get(product.categoria_id) ?? 'Novidades' : 'Novidades',
        imageUrl: image ? signedUrls.get(image.caminho_storage) ?? null : null,
        alt: image?.texto_alternativo || product.nome,
      };
    }),
  };
}
