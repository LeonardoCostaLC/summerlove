import type { Produto, ProdutoImagem, Variacao } from '../../tipos/database';

export interface ProdutoDetalhePublico {
  produto: Produto;
  imagens: Array<ProdutoImagem & { url: string | null }>;
  variacoes: Variacao[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ProductClient = { from: (table: string) => any; storage: any };

export async function carregarProdutoPublico(client: ProductClient, slug: string): Promise<ProdutoDetalhePublico | null> {
  const productResult = await client.from('summerlove_produtos').select('*').eq('slug', slug).eq('status', 'publicado').maybeSingle();
  if (productResult.error) throw new Error('product-load-failed');
  const produto = productResult.data as Produto | null;
  if (!produto) return null;

  const [imagesResult, variationsResult] = await Promise.all([
    client.from('summerlove_produto_imagens').select('*').eq('produto_id', produto.id).order('ordem'),
    client.from('summerlove_variacoes').select('*').eq('produto_id', produto.id).eq('ativa', true).order('created_at'),
  ]);
  if (imagesResult.error || variationsResult.error) throw new Error('product-details-load-failed');
  const imagens = (imagesResult.data ?? []) as ProdutoImagem[];
  const variacoes = (variationsResult.data ?? []) as Variacao[];
  const signedResult = imagens.length
    ? await client.storage.from('summerlove-produto-imagens').createSignedUrls(imagens.map(image => image.caminho_storage), 3600)
    : { data: [], error: null };
  const urls = signedResult.error ? [] : signedResult.data ?? [];
  return {
    produto,
    variacoes,
    imagens: imagens.map((image, index) => ({ ...image, url: urls[index]?.signedUrl ?? null })),
  };
}

export interface ItemSacola {
  chave: string;
  produtoId: string;
  slug: string;
  nome: string;
  variacaoId: string;
  variacao: string;
  precoUnitarioCentavos: number;
  quantidade: number;
  estoqueInformado: number;
  caminhoImagem: string | null;
  produtoAtivo?: boolean;
}

export const CHAVE_SACOLA = 'summerlove:cart:v1';

export function lerSacola(storage: Pick<Storage, 'getItem'> = localStorage): ItemSacola[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(CHAVE_SACOLA) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ItemSacola => Boolean(item && typeof item === 'object'
      && typeof item.chave === 'string' && typeof item.produtoId === 'string'
      && typeof item.slug === 'string' && typeof item.nome === 'string'
      && typeof item.variacaoId === 'string' && typeof item.variacao === 'string'
      && (item.caminhoImagem === null || typeof item.caminhoImagem === 'string')
      && Number.isInteger(item.quantidade) && item.quantidade > 0
      && Number.isInteger(item.precoUnitarioCentavos) && item.precoUnitarioCentavos >= 0
      && Number.isInteger(item.estoqueInformado) && item.estoqueInformado >= 0));
  } catch {
    return [];
  }
}

export function adicionarNaSacola(items: ItemSacola[], item: ItemSacola): ItemSacola[] | null {
  if (!item.variacaoId || !Number.isInteger(item.quantidade) || item.quantidade < 1 || item.quantidade > item.estoqueInformado) return null;
  const current = items.find(existing => existing.chave === item.chave);
  const nextQuantity = (current?.quantidade ?? 0) + item.quantidade;
  if (nextQuantity > item.estoqueInformado) return null;
  return current
    ? items.map(existing => existing.chave === item.chave ? { ...existing, quantidade: nextQuantity } : existing)
    : [...items, item];
}

export function subtotalSacola(items: ItemSacola[]): number {
  return items.reduce((total, item) => total + item.precoUnitarioCentavos * item.quantidade, 0);
}

export function alterarQuantidadeSacola(items: ItemSacola[], chave: string, quantidade: number): ItemSacola[] | null {
  const item = items.find(entry => entry.chave === chave);
  if (!item || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > item.estoqueInformado || item.produtoAtivo === false) return null;
  return items.map(entry => entry.chave === chave ? { ...entry, quantidade } : entry);
}

export function sacolaDisponivelParaCheckout(items: ItemSacola[]): boolean {
  return items.length > 0 && items.every(item => item.produtoAtivo === true && item.estoqueInformado >= item.quantidade);
}

export async function revalidarSacola(client: ProductClient, items: ItemSacola[]): Promise<ItemSacola[]> {
  if (!items.length) return [];
  const productIds = [...new Set(items.map(item => item.produtoId))];
  const variationIds = [...new Set(items.map(item => item.variacaoId))];
  const [productsResult, variationsResult] = await Promise.all([
    client.from('summerlove_produtos').select('*').in('id', productIds).eq('status', 'publicado'),
    client.from('summerlove_variacoes').select('*').in('id', variationIds).eq('ativa', true),
  ]);
  if (productsResult.error || variationsResult.error) throw new Error('cart-revalidation-failed');
  const products = new Map<string, Produto>((productsResult.data ?? []).map((product: Produto) => [product.id, product]));
  const variations = new Map<string, Variacao>((variationsResult.data ?? []).map((variation: Variacao) => [variation.id, variation]));
  return items.map(item => {
    const product = products.get(item.produtoId);
    const variation = variations.get(item.variacaoId);
    const valid = Boolean(product && variation && variation.produto_id === product.id);
    return {
      ...item,
      produtoAtivo: valid,
      nome: product?.nome ?? item.nome,
      slug: product?.slug ?? item.slug,
      variacao: valid && variation ? [variation.tamanho, variation.cor].filter(Boolean).join(' · ') || 'Padrão' : item.variacao,
      precoUnitarioCentavos: product ? product.preco_promocional_centavos ?? product.preco_centavos : item.precoUnitarioCentavos,
      estoqueInformado: valid && variation ? variation.estoque : 0,
    };
  });
}
