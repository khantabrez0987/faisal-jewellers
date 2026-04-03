'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/cartStore';
import { getProductImageSrc } from '@/lib/imageFallback';
import { Product } from '@/types';

const proofPoints = [
  {
    title: 'Certified Stones',
    description: 'Each featured piece is selected for cut, clarity, and finish, then checked again before shipment.',
  },
  {
    title: 'Handcrafted Finish',
    description: 'Our signature settings are polished by hand to create sharp light return and comfortable wear.',
  },
  {
    title: 'Trusted Gift Choice',
    description: 'Chosen for proposals, anniversaries, and milestone moments by returning customers.',
  },
];

const customerStats = [
  { value: '91%', label: 'rated the finish and presentation 5 stars' },
  { value: '94%', label: 'said the piece looked better in person' },
  { value: '88%', label: 'recommended Faisal Jewellers to a friend' },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const featuredProduct = products[0];
  const supportingProducts = products.slice(1, 4);
  const addItem = useCart((state) => state.addItem);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data: Product[]) => setProducts(data))
      .catch((error) => console.error('Failed to load products:', error));
  }, []);

  const handleAddToCart = () => {
    if (!featuredProduct) {
      return;
    }

    addItem({ product: featuredProduct, quantity: 1 });
  };

  if (!featuredProduct) {
    return <div className="py-20 text-center text-[color:var(--muted)]">Loading catalog...</div>;
  }

  return (
    <div className="w-full space-y-10">
      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2.5rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_24px_60px_rgba(31,24,16,0.08)] md:p-12">
          <span className="inline-flex rounded-full border border-[color:var(--line)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
            Signature Collection
          </span>
          <h1 className="mt-6 max-w-3xl text-5xl font-black leading-[0.98] text-[color:var(--ink)] md:text-7xl">
            Jewelry designed to mark the moments that matter.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[color:var(--muted)]">
            The new landing page structure stays intact, but the brand returns to
            fine jewelry: strong hero framing, immediate trust signals, and a fast path into cart.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={handleAddToCart}
              className="rounded-full bg-[color:var(--ink)] px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)]"
            >
              Add to Cart
            </button>
            <Link
              href="/products"
              className="rounded-full border border-[color:var(--line)] bg-white px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--ink)] hover:-translate-y-0.5 hover:border-[color:var(--ink)]"
            >
              View Catalog
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {proofPoints.map((point) => (
              <div key={point.title} className="rounded-[1.75rem] border border-[color:var(--line)] bg-white/70 p-5">
                <p className="text-sm font-black uppercase tracking-[0.16em] text-[color:var(--ink)]">
                  {point.title}
                </p>
                <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
                  {point.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2.5rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-5 shadow-[0_24px_60px_rgba(31,24,16,0.08)]">
          <div className="relative overflow-hidden rounded-[2rem] bg-[color:var(--panel-strong)]">
            <Image
              src={getProductImageSrc(featuredProduct.image)}
              alt={featuredProduct.name}
              width={1200}
              height={1400}
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="h-[28rem] w-full object-cover md:h-[34rem]"
            />
            <div className="absolute left-4 top-4 rounded-full bg-[color:rgba(21,21,21,0.82)] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white">
              40% Off Signature Sale
            </div>
          </div>

          <div className="px-2 pb-2 pt-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--accent-strong)]">
                  Featured Product
                </p>
                <h2 className="mt-2 text-3xl font-black text-[color:var(--ink)]">
                  {featuredProduct.name}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-sm text-[color:var(--muted)] line-through">$3990</p>
                <p className="text-3xl font-black text-[color:var(--ink)]">${featuredProduct.price}</p>
              </div>
            </div>

            <p className="mt-4 text-base leading-7 text-[color:var(--muted)]">
              {featuredProduct.description}
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-4 text-center">
                <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Metal</p>
                <p className="mt-2 text-xl font-black text-[color:var(--ink)]">18k</p>
              </div>
              <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-4 text-center">
                <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Warranty</p>
                <p className="mt-2 text-xl font-black text-[color:var(--ink)]">Lifetime</p>
              </div>
              <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-4 text-center">
                <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Shipping</p>
                <p className="mt-2 text-xl font-black text-[color:var(--ink)]">Free</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2.5rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_24px_60px_rgba(31,24,16,0.08)] md:p-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
              Why Faisal
            </span>
            <h2 className="mt-3 text-4xl font-black text-[color:var(--ink)] md:text-5xl">
              A sharper way to sell jewelry online.
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted)]">
            The same high-conversion structure now supports premium jewelry with
            stronger product storytelling, gifting cues, and polished collection browsing.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {supportingProducts.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="overflow-hidden rounded-[2rem] border border-[color:var(--line)] bg-white"
            >
              <div className="relative h-60">
                <Image
                  src={getProductImageSrc(product.image)}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1280px) 22vw, (min-width: 768px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--accent-strong)]">
                  {product.category}
                </p>
                <h3 className="mt-2 text-xl font-black text-[color:var(--ink)]">{product.name}</h3>
                <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">{product.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2.5rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_24px_60px_rgba(31,24,16,0.08)]">
          <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
            Customer Results
          </span>
          <div className="mt-6 space-y-4">
            {customerStats.map((stat) => (
              <div key={stat.value} className="rounded-[1.75rem] border border-[color:var(--line)] bg-white p-6">
                <p className="text-4xl font-black text-[color:var(--ink)]">{stat.value}</p>
                <p className="mt-2 text-sm uppercase tracking-[0.16em] text-[color:var(--muted)]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2.5rem] border border-[color:var(--line)] bg-[color:var(--ink)] p-8 text-white shadow-[0_24px_60px_rgba(31,24,16,0.14)]">
          <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent)]">
            Jewelry Landing Page
          </span>
          <h2 className="mt-4 text-4xl font-black md:text-5xl">
            One hero collection, one clear path to purchase, and a stronger luxury feel.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/75">
            This keeps the storefront architecture you liked from the reference
            while shifting everything back to jewelry: proposals, gifts, heirloom-inspired pieces,
            and fast access to the catalog or direct contact with the store.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/contact"
              className="rounded-full bg-[color:var(--accent)] px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)]"
            >
              Contact Us
            </Link>
            <Link
              href="/products"
              className="rounded-full border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white hover:-translate-y-0.5 hover:border-white/50"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
