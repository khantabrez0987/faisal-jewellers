'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CartSummary } from '@/components/CartSummary';
import { useCart } from '@/lib/cartStore';
import { OrderCustomer } from '@/types';

export default function CheckoutPage() {
  const items = useCart((state) => state.items);
  const [loading, setLoading] = useState(false);
  const [customer, setCustomer] = useState<OrderCustomer>({
    firstName: '',
    lastName: '',
    email: '',
    streetAddress: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
  });
  const [error, setError] = useState('');

  const handlePlaceOrder = async () => {
    const hasMissingField = Object.values(customer).some((value) => !value.trim());

    if (hasMissingField) {
      setError('Please complete all shipping fields before placing the order.');
      return;
    }

    setLoading(true);
    setError('');

    const response = await fetch('/api/checkout/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      }),
    });

    if (!response.ok) {
      setLoading(false);
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error || 'Unable to start Stripe checkout.');
      return;
    }

    const data = (await response.json()) as { checkoutUrl: string | null };

    if (!data.checkoutUrl) {
      setLoading(false);
      setError('Stripe did not return a checkout URL.');
      return;
    }

    window.location.href = data.checkoutUrl;
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center py-16 bg-purple-50 rounded-2xl border-2 border-dashed border-purple-300 p-8 max-w-md">
          <div className="text-6xl mb-4">🛒</div>
          <p className="text-gray-800 text-lg font-semibold mb-2">Your cart is empty</p>
          <p className="text-gray-700 mb-8">Add some items before checking out.</p>
          <Link href="/products" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-400 to-pink-400 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-purple-300/50 transition-all duration-300 transform hover:scale-105">
            Continue Shopping →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-12">
        <span className="text-sm font-bold text-purple-600 tracking-widest uppercase">💳 Complete Your Purchase</span>
        <h1 className="text-5xl md:text-6xl font-black text-gray-900 mt-2">Checkout</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Information */}
          <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">🏠</span>
              <h2 className="text-2xl font-bold text-gray-900">Shipping Address</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="First Name"
                value={customer.firstName}
                onChange={(event) => setCustomer({ ...customer, firstName: event.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
              <input
                type="text"
                placeholder="Last Name"
                value={customer.lastName}
                onChange={(event) => setCustomer({ ...customer, lastName: event.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={customer.email}
                onChange={(event) => setCustomer({ ...customer, email: event.target.value })}
                className="md:col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
              <input
                type="text"
                placeholder="Street Address"
                value={customer.streetAddress}
                onChange={(event) => setCustomer({ ...customer, streetAddress: event.target.value })}
                className="md:col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
              <input
                type="text"
                placeholder="City"
                value={customer.city}
                onChange={(event) => setCustomer({ ...customer, city: event.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
              <input
                type="text"
                placeholder="State/Province"
                value={customer.state}
                onChange={(event) => setCustomer({ ...customer, state: event.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
              <input
                type="text"
                placeholder="ZIP/Postal Code"
                value={customer.postalCode}
                onChange={(event) => setCustomer({ ...customer, postalCode: event.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
              <input
                type="text"
                placeholder="Country"
                value={customer.country}
                onChange={(event) => setCustomer({ ...customer, country: event.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
              />
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">💳</span>
              <h2 className="text-2xl font-bold text-gray-900">Stripe Checkout</h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              After you confirm your shipping details, you&apos;ll be redirected to Stripe&apos;s secure hosted checkout page to complete payment.
            </p>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div>
          <CartSummary />
          {error ? <p className="mt-4 text-sm font-semibold text-red-600">{error}</p> : null}
          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className="w-full mt-6 bg-gradient-to-r from-purple-400 to-pink-400 text-white py-4 rounded-full hover:shadow-lg hover:shadow-purple-300/50 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg transition-all duration-300 transform hover:scale-105"
          >
            {loading ? '⏳ Redirecting...' : 'Pay with Stripe'}
          </button>
          <Link
            href="/cart"
            className="block w-full mt-3 text-center text-purple-600 hover:text-purple-700 font-semibold py-3 hover:bg-purple-50 rounded-lg transition-all duration-300"
          >
            ← Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
}
