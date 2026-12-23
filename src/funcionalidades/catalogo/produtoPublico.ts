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
