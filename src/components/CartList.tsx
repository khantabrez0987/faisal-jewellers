'use client';

import { useCart } from '@/lib/cartStore';
import Image from 'next/image';
import Link from 'next/link';
import { getProductImageSrc } from '@/lib/imageFallback';

export function CartList() {
  const items = useCart((state) => state.items);
  const removeItem = useCart((state) => state.removeItem);
  const updateQuantity = useCart((state) => state.updateQuantity);

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg mb-4">Your cart is empty</p>
        <Link href="/products" className="text-purple-600 hover:text-purple-700 font-semibold">
          Continue Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.product.id} className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-purple-100 flex gap-6 items-start">
          {/* Product Image */}
          <div className="relative w-28 h-28 flex-shrink-0 rounded-xl overflow-hidden bg-purple-50">
            <Image
              src={getProductImageSrc(item.product.image)}
              alt={item.product.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </div>

          {/* Product Details */}
          <div className="flex-grow">
            <h3 className="font-bold text-lg text-gray-900 mb-1 group-hover:text-purple-500 transition-colors">{item.product.name}</h3>
            <p className="text-gray-700 text-sm mb-4">{item.product.category}</p>
            <p className="text-2xl font-bold text-purple-500">${item.product.price}</p>

            {/* Quantity Selector */}
            <div className="flex items-center gap-3 mt-4 bg-purple-50 rounded-lg p-2 w-fit">
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                className="w-8 h-8 rounded-md bg-purple-200 hover:bg-purple-400 hover:text-white transition-colors flex items-center justify-center font-bold"
              >
                −
              </button>
              <span className="px-3 font-bold text-gray-900 min-w-[2rem] text-center">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                className="w-8 h-8 rounded-md bg-gray-200 hover:bg-purple-600 hover:text-white transition-colors flex items-center justify-center font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Price and Actions */}
          <div className="text-right flex flex-col items-end justify-between h-full">
            <div>
              <p className="text-sm text-gray-600 mb-1">Subtotal</p>
              <p className="text-2xl font-black text-gray-900">
                ${(item.product.price * item.quantity).toFixed(2)}
              </p>
            </div>
            <button
              onClick={() => removeItem(item.product.id)}
              className="text-red-500 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-lg font-semibold transition-all duration-300"
            >
              🗑️ Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
