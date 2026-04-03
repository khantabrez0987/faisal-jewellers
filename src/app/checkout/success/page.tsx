'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/cartStore';

interface CheckoutStatus {
  orderNumber: string;
  paymentStatus: 'pending' | 'paid';
  customerEmail: string;
}

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const clearCart = useCart((state) => state.clearCart);
  const [status, setStatus] = useState<CheckoutStatus | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    fetch(`/api/checkout/session-status?session_id=${encodeURIComponent(sessionId)}`, {
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Failed to load checkout status');
        }

        const data = (await response.json()) as CheckoutStatus;
        setStatus(data);
      })
      .catch(() => {
        setError('We could not confirm your order automatically. Please contact support if payment was completed.');
      });
  }, [sessionId]);

  const displayError = !sessionId ? 'Missing checkout session.' : error;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-2xl w-full text-center py-20 bg-green-50 border-2 border-green-300 rounded-3xl p-12 shadow-lg">
        <div className="text-8xl mb-6 animate-bounce">✓</div>
        <h1 className="text-5xl font-black bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent mb-4">
          Payment Received
        </h1>
        {displayError ? (
          <p className="text-red-600 font-semibold">{displayError}</p>
        ) : status ? (
          <>
            <p className="text-xl text-gray-800 mb-2 font-semibold">Thank you for your purchase.</p>
            <p className="text-gray-700 mb-8 leading-relaxed">
              Your order has been recorded{status.customerEmail ? ` for ${status.customerEmail}` : ''}.
            </p>
            <div className="bg-white rounded-xl p-6 mb-8 border border-green-200">
              <p className="text-sm text-gray-700 mb-2">Order Confirmation</p>
              <p className="text-3xl font-black text-gray-900">#{status.orderNumber}</p>
              <p className="mt-3 text-sm font-semibold text-green-700">
                Payment status: {status.paymentStatus.toUpperCase()}
              </p>
            </div>
          </>
        ) : (
          <p className="text-gray-700 font-semibold">Confirming your payment...</p>
        )}
        <Link
          href="/products"
          className="inline-flex items-center justify-center bg-gradient-to-r from-purple-400 to-pink-400 text-white px-10 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-purple-300/50 transition-all duration-300 transform hover:scale-105"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
