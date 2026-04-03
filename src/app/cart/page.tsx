'use client';

import Link from 'next/link';
import { CartList } from '@/components/CartList';
import { CartSummary } from '@/components/CartSummary';
import { useCart } from '@/lib/cartStore';

export default function CartPage() {
  const items = useCart((state) => state.items);

  return (
    <div>
      {/* Page Header */}
      <div className="mb-12">
        <span className="text-sm font-bold text-purple-500 tracking-widest uppercase">🛒 Checkout</span>
        <h1 className="text-5xl md:text-6xl font-black text-gray-900 mt-2">Your Shopping Cart</h1>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 bg-purple-50 rounded-2xl border-2 border-dashed border-purple-300">
          <div className="text-6xl mb-4">🛒</div>
          <p className="text-gray-800 text-lg font-semibold mb-2">Your cart is empty</p>
          <p className="text-gray-700 mb-8">Discover our beautiful jewelry collection and add something special to your cart.</p>
          <Link href="/products" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-400 to-pink-400 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-purple-300/50 transition-all duration-300 transform hover:scale-105">
            Continue Shopping →
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <CartList />
          </div>
          <div>
            <CartSummary />
            <Link
              href="/checkout"
              className="w-full block mt-6 text-center bg-gradient-to-r from-purple-400 to-pink-400 text-white py-4 rounded-full hover:shadow-lg hover:shadow-purple-300/50 font-bold text-lg transition-all duration-300 transform hover:scale-105"
            >
              Proceed to Checkout →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
