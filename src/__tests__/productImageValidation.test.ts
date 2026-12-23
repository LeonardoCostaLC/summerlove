import { describe, expect, it } from 'vitest';
import { MAX_IMAGE_BYTES, validateProductImage } from '../paginas/admin/productImageValidation';

describe('validateProductImage', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s within the cap', type => {
    expect(validateProductImage({ type, size: MAX_IMAGE_BYTES }, 7)).toBeNull();
  });

  it('rejects unsupported, empty and oversized files', () => {
    expect(validateProductImage({ type: 'image/svg+xml', size: 100 }, 0)).toMatch(/JPG, PNG ou WebP/);
    expect(validateProductImage({ type: 'image/png', size: 0 }, 0)).toMatch(/5 MB/);
    expect(validateProductImage({ type: 'image/jpeg', size: MAX_IMAGE_BYTES + 1 }, 0)).toMatch(/5 MB/);
  });

  it('rejects uploads after the product reaches eight images', () => {
    expect(validateProductImage({ type: 'image/jpeg', size: 100 }, 8)).toMatch(/limite de 8/);
  });
});
