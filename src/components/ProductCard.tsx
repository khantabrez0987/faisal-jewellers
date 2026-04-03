'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types';
import { useCart } from '@/lib/cartStore';
import { getProductImageSrc } from '@/lib/imageFallback';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCart((state) => state.addItem);
  const imageSrc = getProductImageSrc(product.image);

  const handleAddToCart = () => {
    addItem({ product, quantity: 1 });
    alert(`${product.name} added to cart!`);
  };

  return (
    <div className="group overflow-hidden rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] shadow-[0_18px_40px_rgba(31,24,16,0.08)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(31,24,16,0.14)]">
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative h-72 overflow-hidden bg-[color:var(--panel-strong)]">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />

          <div className="absolute left-4 top-4 rounded-full border border-white/40 bg-[color:rgba(255,255,255,0.82)] px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[color:var(--ink)] backdrop-blur-sm">
            {product.category}
          </div>

          {!product.inStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm">
              <span className="rounded-full bg-red-400/90 px-4 py-2 text-lg font-bold text-white">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        <div className="flex h-full flex-col p-6">
          <h3 className="mb-2 text-xl font-black text-[color:var(--ink)]">{product.name}</h3>
          <p className="mb-4 flex-grow text-sm leading-6 text-[color:var(--muted)]">
            {product.description}
          </p>

          <div className="mb-4 flex items-center gap-2">
            <div className="flex items-center gap-1 text-sm">
              <span className="text-[color:var(--accent)]">★</span>
              <span className="font-semibold text-[color:var(--ink)]">{product.rating}</span>
              <span className="text-[color:var(--muted)]">({product.reviews})</span>
            </div>
          </div>
        </div>
      </Link>

      <div className="px-6 pb-6">
        <div className="flex items-center justify-between gap-3 border-t border-[color:var(--line)] pt-4">
          <div>
            <span className="text-2xl font-black text-[color:var(--ink)]">${product.price}</span>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className={`flex-1 rounded-full py-2.5 font-bold uppercase tracking-[0.16em] transition-all duration-300 ${
              product.inStock
                ? 'bg-[color:var(--ink)] text-white hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)]'
                : 'cursor-not-allowed bg-gray-200 text-gray-500 opacity-60'
            }`}
          >
            {product.inStock ? 'Add to Cart' : 'Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
