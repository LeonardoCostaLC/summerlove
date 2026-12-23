export function slugify(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function parsePriceCents(value: string): number | null {
  const normalized = value.trim().replace(/R\$\s?/i, '').replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100);
}

export function parseStockUnits(value: string): number | null {
  const normalized = value.trim();
  if (!/^\d+$/.test(normalized)) return null;
  const units = Number(normalized);
  if (!Number.isSafeInteger(units) || units > 2_147_483_647) return null;
  return units;
}

export function normalizeOption(value: string): string | null {
  return value.trim() || null;
}

export function variationLabel(size: string | null, color: string | null): string {
  const label = [size, color].filter(Boolean).join(' · ');
  return label || 'Única';
}

export function isOutOfStock(stock: number): boolean {
  return stock <= 0;
}

export function hasDuplicateVariation(
  variations: Array<{ id: string; tamanho: string | null; cor: string | null }>,
  currentId: string | null,
  size: string | null,
  color: string | null,
): boolean {
  const normalize = (value: string | null) => value?.trim().toLocaleLowerCase('pt-BR') ?? '';
  return variations.some(variation => variation.id !== currentId
    && normalize(variation.tamanho) === normalize(size)
    && normalize(variation.cor) === normalize(color));
}
