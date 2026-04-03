'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order } from '@/types';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isChecking, setIsChecking] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/orders', { cache: 'no-store' })
      .then(async (response) => {
        if (response.status === 401) {
          window.location.href = '/admin';
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load orders');
        }

        const data = (await response.json()) as Order[];
        setOrders(data);
        setIsChecking(false);
      })
      .catch(() => {
        setError('Unable to load orders.');
        setIsChecking(false);
      });
  }, []);

  if (isChecking) {
    return <div className="py-20 text-center text-[color:var(--muted)]">Loading orders...</div>;
  }

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-col gap-4 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_24px_60px_rgba(31,24,16,0.08)] md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
            Admin Orders
          </span>
          <h1 className="mt-3 text-4xl font-black text-[color:var(--ink)]">All orders</h1>
          <p className="mt-3 text-[color:var(--muted)]">
            Review customer details, purchased items, and totals from the current checkout flow.
          </p>
        </div>
        <Link
          href="/admin"
          className="rounded-full border border-[color:var(--line)] bg-white px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--ink)] hover:border-[color:var(--ink)]"
        >
          Back to Catalog Admin
        </Link>
      </div>

      {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}

      {orders.length === 0 ? (
        <div className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-10 text-center text-[color:var(--muted)]">
          No orders yet.
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_18px_40px_rgba(31,24,16,0.08)]"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--accent-strong)]">
                    {order.orderNumber}
                  </p>
                  <h2 className="mt-2 text-2xl font-black text-[color:var(--ink)]">
                    {order.customer.firstName} {order.customer.lastName}
                  </h2>
                  <p className="mt-2 text-sm text-[color:var(--muted)]">{order.customer.email}</p>
                  <p className="mt-1 text-sm text-[color:var(--muted)]">
                    {order.customer.streetAddress}, {order.customer.city}, {order.customer.state},{' '}
                    {order.customer.postalCode}, {order.customer.country}
                  </p>
                </div>
                <div className="text-sm text-[color:var(--muted)] md:text-right">
                  <p>{new Date(order.createdAt).toLocaleString()}</p>
                  <p className="mt-2 font-semibold text-[color:var(--ink)]">
                    {order.paymentStatus.toUpperCase()} · {order.fulfillmentStatus.toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {order.items.map((item) => (
                  <div key={`${order.id}-${item.productId}`} className="flex items-center justify-between rounded-[1.25rem] border border-[color:var(--line)] bg-white px-4 py-3">
                    <div>
                      <p className="font-semibold text-[color:var(--ink)]">{item.name}</p>
                      <p className="text-sm text-[color:var(--muted)]">
                        Qty {item.quantity} · ${item.price}
                      </p>
                    </div>
                    <p className="font-bold text-[color:var(--ink)]">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-3 text-sm md:grid-cols-4">
                <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-white p-4">
                  <p className="uppercase tracking-[0.16em] text-[color:var(--muted)]">Subtotal</p>
                  <p className="mt-2 text-xl font-black text-[color:var(--ink)]">${order.subtotal.toFixed(2)}</p>
                </div>
                <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-white p-4">
                  <p className="uppercase tracking-[0.16em] text-[color:var(--muted)]">Tax</p>
                  <p className="mt-2 text-xl font-black text-[color:var(--ink)]">${order.tax.toFixed(2)}</p>
                </div>
                <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-white p-4">
                  <p className="uppercase tracking-[0.16em] text-[color:var(--muted)]">Shipping</p>
                  <p className="mt-2 text-xl font-black text-[color:var(--ink)]">${order.shipping.toFixed(2)}</p>
                </div>
                <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-white p-4">
                  <p className="uppercase tracking-[0.16em] text-[color:var(--muted)]">Total</p>
                  <p className="mt-2 text-xl font-black text-[color:var(--ink)]">${order.total.toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
