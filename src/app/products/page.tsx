'use client';

import { useEffect, useState } from 'react';
import { ProductGrid } from '@/components/ProductGrid';
import { Product } from '@/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data: Product[]) => setProducts(data))
      .catch((error) => console.error('Failed to load products:', error));
  }, []);

  const categories = Array.from(new Set(products.map((product) => product.category)));
  const filteredProducts = selectedCategory
    ? products.filter((product) => product.category === selectedCategory)
    : products;

  return (
    <div>
      <div className="mb-12 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-8 py-10 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
        <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
          Catalog
        </span>
        <h1 className="mt-3 text-5xl font-black text-[color:var(--ink)] md:text-6xl">
          Fine jewelry curated for gifting and keeping.
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-[color:var(--muted)]">
          Browse rings, necklaces, earrings, bracelets, and statement pieces
          designed to feel elevated from first glance to final unboxing.
        </p>
      </div>

      <div className="mb-12 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
        <h3 className="mb-6 text-xl font-black text-[color:var(--ink)]">
          Filter by category
        </h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`rounded-full px-6 py-3 text-sm font-bold uppercase tracking-[0.16em] transition-all duration-300 ${
              selectedCategory === null
                ? 'bg-[color:var(--ink)] text-white'
                : 'border border-[color:var(--line)] bg-white text-[color:var(--muted)] hover:border-[color:var(--ink)] hover:text-[color:var(--ink)]'
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((category) => {
            const count = products.filter((product) => product.category === category).length;

            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-6 py-3 text-sm font-bold uppercase tracking-[0.16em] transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-[color:var(--ink)] text-white'
                    : 'border border-[color:var(--line)] bg-white text-[color:var(--muted)] hover:border-[color:var(--ink)] hover:text-[color:var(--ink)]'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-8">
        <p className="text-lg font-semibold text-[color:var(--muted)]">
          Showing <span className="font-black text-[color:var(--ink)]">{filteredProducts.length}</span>{' '}
          product{filteredProducts.length !== 1 ? 's' : ''}
        </p>
      </div>

      {filteredProducts.length > 0 ? (
        <ProductGrid products={filteredProducts} />
      ) : (
        <div className="rounded-[2rem] border border-dashed border-[color:var(--line)] bg-[color:var(--panel)] py-20 text-center">
          <p className="mb-2 text-lg font-semibold text-[color:var(--ink)]">No products found</p>
          <p className="text-[color:var(--muted)]">Try selecting a different category</p>
        </div>
      )}
    </div>
  );
}
