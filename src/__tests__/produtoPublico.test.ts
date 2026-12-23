import { describe, expect, it } from 'vitest';
import { adicionarNaSacola, alterarQuantidadeSacola, lerSacola, revalidarSacola, sacolaDisponivelParaCheckout, subtotalSacola, type ItemSacola } from '../funcionalidades/catalogo/produtoPublico';

const variationItem: ItemSacola = {
  chave: 'product-1:variation-1',
  produtoId: 'product-1',
  slug: 'vestido-leve',
  nome: 'Vestido leve',
  variacaoId: 'variation-1',
  variacao: 'M · Branco',
  precoUnitarioCentavos: 18990,
  quantidade: 1,
  estoqueInformado: 2,
  caminhoImagem: null,
};

describe('detalhe e sacola inicial', () => {
  it('adiciona variação e impede quantidade acima do estoque', () => {
    expect(adicionarNaSacola([], variationItem)).toEqual([variationItem]);
    expect(adicionarNaSacola([variationItem], { ...variationItem, quantidade: 1 })?.[0].quantidade).toBe(2);
    expect(adicionarNaSacola([variationItem], { ...variationItem, quantidade: 2 })).toBeNull();
  });

  it('calcula subtotal em centavos inteiros', () => {
    expect(subtotalSacola([{ ...variationItem, quantidade: 2 }])).toBe(37980);
  });

  it('altera quantidade somente dentro do estoque validado', () => {
    expect(alterarQuantidadeSacola([variationItem], variationItem.chave, 2)?.[0].quantidade).toBe(2);
    expect(alterarQuantidadeSacola([variationItem], variationItem.chave, 3)).toBeNull();
    expect(alterarQuantidadeSacola([{ ...variationItem, produtoAtivo: false }], variationItem.chave, 1)).toBeNull();
  });

  it('bloqueia checkout se houver item desativado ou quantidade acima do estoque', () => {
    expect(sacolaDisponivelParaCheckout([{ ...variationItem, produtoAtivo: true }])).toBe(true);
    expect(sacolaDisponivelParaCheckout([{ ...variationItem, produtoAtivo: true, estoqueInformado: 0 }])).toBe(false);
    expect(sacolaDisponivelParaCheckout([{ ...variationItem, produtoAtivo: false }])).toBe(false);
    expect(sacolaDisponivelParaCheckout([])).toBe(false);
  });

  it('revalida preço, nome e estoque e bloqueia variação removida', async () => {
    const resultFor = (data: unknown[]) => {
      const builder = {
        select: () => builder,
        in: () => builder,
        eq: () => builder,
        then: (resolve: (value: { data: unknown[]; error: null }) => unknown) => Promise.resolve({ data, error: null }).then(resolve),
      };
      return builder;
    };
    const client = {
      from: (table: string) => table === 'summerlove_produtos'
        ? resultFor([{ id: 'product-1', slug: 'vestido-atualizado', nome: 'Vestido atual', preco_centavos: 20000, preco_promocional_centavos: 17990 }])
        : resultFor([{ id: 'variation-1', produto_id: 'product-1', estoque: 1 }]),
      storage: {},
    };
    const [fresh] = await revalidarSacola(client as never, [variationItem]);
    expect(fresh).toMatchObject({ nome: 'Vestido atual', slug: 'vestido-atualizado', variacao: 'Padrão', precoUnitarioCentavos: 17990, estoqueInformado: 1, produtoAtivo: true });
    const removed = await revalidarSacola({ ...client, from: (table: string) => table === 'summerlove_produtos' ? resultFor([]) : resultFor([]) } as never, [variationItem]);
    expect(removed[0]).toMatchObject({ estoqueInformado: 0, produtoAtivo: false });
  });

  it('lê o formato versionado da sacola e descarta JSON inválido', () => {
    const storage = { getItem: () => JSON.stringify([variationItem, { chave: 'invalid' }]) };
    expect(lerSacola(storage)).toEqual([variationItem]);
    expect(lerSacola({ getItem: () => '{' })).toEqual([]);
  });
});
