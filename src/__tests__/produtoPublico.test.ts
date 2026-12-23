import { describe, expect, it } from 'vitest';
import { adicionarNaSacola, lerSacola, subtotalSacola, type ItemSacola } from '../funcionalidades/catalogo/produtoPublico';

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

  it('lê o formato versionado da sacola e descarta JSON inválido', () => {
    const storage = { getItem: () => JSON.stringify([variationItem, { chave: 'invalid' }]) };
    expect(lerSacola(storage)).toEqual([variationItem]);
    expect(lerSacola({ getItem: () => '{' })).toEqual([]);
  });
});
