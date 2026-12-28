import { useEffect } from 'react';

export interface OfferJsonLd {
  '@type': string;
  price: number;
  priceCurrency: string;
  availability: string;
  url: string;
}

export interface ProductJsonLd {
  '@context': string;
  '@type': 'Product';
  name: string;
  description: string;
  image: string[];
  brand: { '@type': 'Brand'; name: string };
  offers: OfferJsonLd;
}

export interface PageMetaOptions {
  title: string;
  description: string;
  image?: string;
  canonical?: string;
  ogType?: string;
  noindex?: boolean;
  product?: {
    name: string;
    description: string;
    images: string[];
    price: number;
    availability: string;
    url: string;
  };
}

const DEFAULT_IMAGE = '/demo/look-1.jpg';
const SITE_URL = typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUMMERLOVE_SITE_URL
  ? import.meta.env.VITE_SUMMERLOVE_SITE_URL
  : 'https://summerlove027.com.br';

function ensureMetaTag(selector: string, attr: Record<string, string>, content: string): HTMLMetaElement | null {
  let meta = document.querySelector(selector);
  if (!meta) {
    meta = document.createElement('meta');
    for (const [key, value] of Object.entries(attr)) meta.setAttribute(key, value);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
  return meta as HTMLMetaElement;
}

function ensureLinkTag(selector: string, attr: Record<string, string>, href: string): HTMLLinkElement | null {
  let link = document.querySelector(selector);
  if (!link) {
    link = document.createElement('link');
    for (const [key, value] of Object.entries(attr)) link.setAttribute(key, value);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
  return link as HTMLLinkElement;
}

export function usePageMeta(options: PageMetaOptions): void {
  useEffect(() => {
    document.title = options.title;

    ensureMetaTag('meta[name="description"]', { name: 'description' }, options.description);
    ensureMetaTag('meta[property="og:title"]', { property: 'og:title' }, options.title);
    ensureMetaTag('meta[property="og:description"]', { property: 'og:description' }, options.description);
    ensureMetaTag('meta[property="og:image"]', { property: 'og:image' }, options.image ?? DEFAULT_IMAGE);
    ensureMetaTag('meta[property="og:locale"]', { property: 'og:locale' }, 'pt_BR');
    ensureMetaTag('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
    ensureMetaTag('meta[name="twitter:title"]', { name: 'twitter:title' }, options.title);
    ensureMetaTag('meta[name="twitter:description"]', { name: 'twitter:description' }, options.description);

    if (options.canonical) {
      ensureLinkTag('link[rel="canonical"]', { rel: 'canonical' }, options.canonical);
    } else {
      document.querySelector('link[rel="canonical"]')?.remove();
    }

    if (options.noindex) {
      ensureMetaTag('meta[name="robots"]', { name: 'robots' }, 'noindex, follow');
    } else {
      document.querySelector('meta[name="robots"]')?.remove();
    }

    if (options.product) {
      const jsonLd: ProductJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: options.product.name,
        description: options.product.description,
        image: options.product.images.slice(0, 5),
        brand: { '@type': 'Brand', name: 'Summer Love 027' },
        offers: {
          '@type': 'Offer',
          price: options.product.price,
          priceCurrency: 'BRL',
          availability: options.product.availability,
          url: options.product.url,
        },
      };
      let script = document.querySelector('script[data-seo="product"]') as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo', 'product');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else {
      document.querySelector('script[data-seo="product"]')?.remove();
    }
  }, [options.title, options.description, options.image, options.canonical, options.noindex, options.product?.name, options.product?.price]);
}

export { SITE_URL };
