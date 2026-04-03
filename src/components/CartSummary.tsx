'use client';

import { useCart } from '@/lib/cartStore';

export function CartSummary() {
  const totalPrice = useCart((state) => state.getTotalPrice());
  const totalItems = useCart((state) => state.getTotalItems());

  const taxRate = 0.1;
  const tax = totalPrice * taxRate;
  const shipping = totalPrice > 100 ? 0 : 10;
  const total = totalPrice + tax + shipping;

  return (
    <div className="bg-white p-8 rounded-2xl border border-purple-100 shadow-sm sticky top-24">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

      <div className="space-y-4 mb-6 pb-6 border-b-2 border-purple-100">
        <div className="flex justify-between text-gray-800">
          <span className="font-medium">Subtotal</span>
          <span className="font-semibold">${totalPrice.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-800">
          <span className="font-medium">Items</span>
          <span className="font-semibold">{totalItems}</span>
        </div>
        <div className="flex justify-between text-gray-800">
          <span className="font-medium">Tax (10%)</span>
          <span className="font-semibold">${tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-800">
          <span className="font-medium">Shipping</span>
          <span className="font-semibold inline-flex items-center gap-2">
            {shipping === 0 ? (
              <>
                <span className="line-through text-gray-400">$10.00</span>
                <span className="text-green-500 font-bold">FREE</span>
              </>
            ) : (
              `$${shipping.toFixed(2)}`
            )}
          </span>
        </div>
      </div>

      <div className="flex justify-between text-2xl font-black mb-6 text-gray-900">
        <span>Total:</span>
        <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          ${total.toFixed(2)}
        </span>
      </div>

      {totalPrice > 0 && totalPrice < 100 && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-300 rounded-xl p-4 mb-2">
          <p className="text-sm font-semibold text-green-800 flex items-center gap-2">
            <span>🎉</span>
            Spend ${(100 - totalPrice).toFixed(2)} more for FREE shipping!
          </p>
        </div>
      )}
    </div>
  );
}
