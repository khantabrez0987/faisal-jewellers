import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/components/AddToCartButton';
import { getProductImageSrc } from '@/lib/imageFallback';
import { getProductById } from '@/lib/productsStore';

export const dynamic = 'force-dynamic';

interface ProductDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="w-full">
      <Link
        href="/products"
        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)] hover:text-[color:var(--ink)]"
      >
        ← Back to catalog
      </Link>

      <section className="grid gap-8 rounded-[2.5rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-6 shadow-[0_24px_60px_rgba(31,24,16,0.08)] md:p-10 lg:grid-cols-[1fr_0.95fr]">
        <div className="relative overflow-hidden rounded-[2rem] bg-[color:var(--panel-strong)]">
          <Image
            src={getProductImageSrc(product.image)}
            alt={product.name}
            width={1200}
            height={1400}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-full min-h-[24rem] w-full object-cover"
          />
          <div className="absolute left-4 top-4 rounded-full border border-white/40 bg-[color:rgba(255,255,255,0.82)] px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[color:var(--ink)] backdrop-blur-sm">
            {product.category}
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
            Product Detail
          </span>
          <h1 className="mt-4 text-4xl font-black text-[color:var(--ink)] md:text-5xl">
            {product.name}
          </h1>
          <p className="mt-5 text-lg leading-8 text-[color:var(--muted)]">
            {product.description}
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-4 text-center">
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Rating</p>
              <p className="mt-2 text-xl font-black text-[color:var(--ink)]">{product.rating}</p>
            </div>
            <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-4 text-center">
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Reviews</p>
              <p className="mt-2 text-xl font-black text-[color:var(--ink)]">{product.reviews}</p>
            </div>
            <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-4 text-center">
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Status</p>
              <p className="mt-2 text-xl font-black text-[color:var(--ink)]">
                {product.inStock ? 'In Stock' : 'Sold Out'}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-[1.75rem] border border-[color:var(--line)] bg-white p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-[color:var(--muted)]">Price</p>
                <p className="mt-2 text-4xl font-black text-[color:var(--ink)]">${product.price}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <AddToCartButton product={product} />
                <Link
                  href="/cart"
                  className="rounded-full border border-[color:var(--line)] px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--ink)] hover:border-[color:var(--ink)]"
                >
                  View Cart
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
