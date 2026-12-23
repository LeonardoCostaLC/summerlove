import { describe, expect, it } from 'vitest';
import {
  hasDuplicateVariation,
  isOutOfStock,
  normalizeOption,
  parsePriceCents,
  parseStockUnits,
  slugify,
  variationLabel,
} from '../paginas/admin/catalogValidation';

describe('validação do catálogo', () => {
  it('gera slug sem acentos ou sinais', () => {
    expect(slugify('  Saída de Praia — Verão  ')).toBe('saida-de-praia-verao');
  });

  it.each([
    ['129,90', 12990],
    ['R$ 1.299,50', 129950],
    ['0', 0],
  ])('converte preço %s para centavos', (value, cents) => {
    expect(parsePriceCents(value)).toBe(cents);
  });

  it.each(['', '-5,00', '12,999', 'não é preço'])('recusa preço inválido %s', value => {
    expect(parsePriceCents(value)).toBeNull();
  });

  it.each([
    ['0', 0],
    ['12', 12],
    [' 7 ', 7],
  ])('converte estoque %s em unidades', (value, units) => {
    expect(parseStockUnits(value)).toBe(units);
  });

  it.each(['', '-1', '1.5', '1,5', '2147483648', 'abc'])('recusa estoque inválido %s', value => {
    expect(parseStockUnits(value)).toBeNull();
  });

  it('normaliza opções vazias e identifica a opção única', () => {
    expect(normalizeOption('  ')).toBeNull();
    expect(variationLabel(null, null)).toBe('Única');
    expect(variationLabel('M', 'Preto')).toBe('M · Preto');
  });

  it('identifica estoque zerado e opções repetidas ignorando maiúsculas', () => {
    expect(isOutOfStock(0)).toBe(true);
    expect(isOutOfStock(2)).toBe(false);
    expect(hasDuplicateVariation([{ id: '1', tamanho: 'M', cor: 'Preto' }], null, 'm', 'preto')).toBe(true);
    expect(hasDuplicateVariation([{ id: '1', tamanho: 'M', cor: 'Preto' }], '1', 'M', 'Preto')).toBe(false);
  });
});
