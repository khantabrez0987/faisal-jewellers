const FALLBACK_IMAGE_SRC = '/file.svg';

export function getProductImageSrc(src: unknown) {
  if (typeof src === 'string') {
    const value = src.trim();
    return value ? value : FALLBACK_IMAGE_SRC;
  }

  if (
    typeof src === 'object' &&
    src !== null &&
    'src' in src &&
    typeof (src as { src?: unknown }).src === 'string'
  ) {
    const value = (src as { src: string }).src.trim();
    return value ? value : FALLBACK_IMAGE_SRC;
  }

  return FALLBACK_IMAGE_SRC;
}
