'use client';

import { Product } from '@/types';
import { useCart } from '@/lib/cartStore';

interface AddToCartButtonProps {
  product: Product;
  label?: string;
  className?: string;
}

export function AddToCartButton({
  product,
  label = 'Add to Cart',
  className = 'rounded-full bg-[color:var(--ink)] px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)]',
}: AddToCartButtonProps) {
  const addItem = useCart((state) => state.addItem);

  return (
    <button
      type="button"
      onClick={() => addItem({ product, quantity: 1 })}
      disabled={!product.inStock}
      className={`${className} ${!product.inStock ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      {product.inStock ? label : 'Out of Stock'}
    </button>
  );
}
