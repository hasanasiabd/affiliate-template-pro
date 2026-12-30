import { affiliateUrl } from "@/lib/catalog";
import type { Category, Product, SiteConfig } from "@/lib/types";
import type { CardProduct } from "./ProductCard";

/** Server-side mapper: resolves the affiliate URL (with marketplace tag) once. */
export function toCardProduct(
  product: Product,
  site: SiteConfig,
  categories: Category[],
): CardProduct {
  const href = affiliateUrl(product, site);
  return {
    slug: product.slug,
    title: product.title,
    brand: product.brand,
    category: product.category,
    categoryName: categories.find((c) => c.slug === product.category)?.name ?? product.category,
    tagline: product.tagline,
    price: product.price,
    priceUpdatedDate: product.priceUpdatedDate,
    rating: product.rating,
    badge: product.badge,
    image: product.image,
    imageAlt: product.imageAlt,
    hue: product.hue,
    href,
    demo: Boolean(product.demo) || !href || href.startsWith("#"),
  };
}

export function parsePrice(price: string): number {
  const n = parseFloat(price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}
