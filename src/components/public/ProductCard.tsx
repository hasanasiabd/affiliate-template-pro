import Link from "next/link";
import ProductVisual from "./ProductVisual";
import Stars from "./Stars";
import AffiliateCta from "./AffiliateCta";

export interface CardProduct {
  slug: string;
  title: string;
  brand: string;
  category: string;
  categoryName: string;
  tagline: string;
  price: string;
  priceUpdatedDate: string;
  rating: number;
  badge?: string;
  image: string;
  imageAlt: string;
  hue: number;
  href: string;
  demo: boolean;
}

export default function ProductCard({ product }: { product: CardProduct }) {
  return (
    <article className="card lift flex flex-col overflow-hidden">
      <Link href={`/products/${product.slug}`} className="relative block" aria-label={`Read the ${product.title} review`}>
        <ProductVisual
          image={product.image}
          imageAlt={product.imageAlt}
          hue={product.hue}
          category={product.category}
          brand={product.brand}
          title={product.title}
        />
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--brand)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-ink)]">
            {product.badge}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="muted text-xs font-medium">{product.categoryName}</span>
          <Stars rating={product.rating} />
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-[var(--brand)]">
            {product.title}
          </Link>
        </h3>
        <p className="muted text-sm leading-relaxed">{product.tagline}</p>
        <div className="mt-auto pt-2">
          <p className="text-lg font-bold">{product.price}</p>
          {product.priceUpdatedDate ? (
            <p className="muted text-xs">{product.priceUpdatedDate}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <AffiliateCta href={product.href} slug={product.slug} demo={product.demo} className="px-3.5 py-2 text-sm" />
            <Link href={`/products/${product.slug}`} className="btn-ghost px-3.5 py-2 text-sm">
              Read review
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
