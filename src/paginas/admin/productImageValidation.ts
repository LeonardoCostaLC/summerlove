export const SUMMERLOVE_IMAGE_BUCKET = 'summerlove-produto-imagens';
export const MAX_PRODUCT_IMAGES = 8;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type ProductImageFile = Pick<File, 'size' | 'type'>;

export function validateProductImage(file: ProductImageFile, currentCount: number): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return 'Use uma imagem JPG, PNG ou WebP.';
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return 'Cada imagem deve ter até 5 MB.';
  }
  if (!Number.isInteger(currentCount) || currentCount < 0 || currentCount >= MAX_PRODUCT_IMAGES) {
    return 'Este produto já atingiu o limite de 8 imagens.';
  }
  return null;
}

/** Decodes and re-encodes the image to strip EXIF and other embedded metadata. */
export async function sanitizeProductImage(file: File): Promise<File> {
  if (typeof createImageBitmap !== 'function') throw new Error('Este navegador não consegue preparar a imagem com segurança.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível preparar a imagem.');
    context.drawImage(bitmap, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(value => value ? resolve(value) : reject(new Error('Não foi possível preparar a imagem.')), file.type, 0.9);
    });
    if (blob.type !== file.type || blob.size <= 0 || blob.size > MAX_IMAGE_BYTES) {
      throw new Error('A imagem preparada deve continuar em JPG, PNG ou WebP e ter até 5 MB.');
    }
    return new File([blob], file.name, { type: blob.type, lastModified: Date.now() });
  } finally {
    bitmap.close();
  }
}
