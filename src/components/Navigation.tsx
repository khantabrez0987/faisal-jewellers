'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cartStore';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';

export function Navigation() {
  const totalItems = useCart((state) => state.getTotalItems());

  return (
    <>
      <div className="border-b border-[color:var(--line)] bg-[color:var(--accent)] px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.28em] text-white sm:text-sm">
        Bridal season event: save up to 40% on signature jewelry
      </div>
      <nav className="signal-shell sticky top-0 z-50 border-b border-[color:var(--line)] bg-[color:var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <Link href="/" className="group flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] text-sm font-black tracking-[0.28em] text-[color:var(--ink)]">
                FJ
              </div>
              <div>
                <span className="block font-[family:var(--font-archivo)] text-lg font-semibold uppercase tracking-[0.26em] text-[color:var(--ink)]">
                  Faisal Jewellers
                </span>
                <span className="block text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">
                  Fine Jewelry
                </span>
              </div>
            </Link>

            <div className="hidden items-center gap-6 md:flex">
              <ThemeSwitcher />
              <div className="flex gap-10">
              <Link href="/" className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)] hover:text-[color:var(--ink)]">
                Home
              </Link>
              <Link href="/products" className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)] hover:text-[color:var(--ink)]">
                Catalog
              </Link>
              <Link href="/contact" className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)] hover:text-[color:var(--ink)]">
                Contact
              </Link>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="md:hidden">
                <ThemeSwitcher />
              </div>
              <Link
                href="/cart"
                className="relative inline-flex items-center gap-3 rounded-full border border-[color:var(--ink)] bg-[color:var(--ink)] px-5 py-2.5 text-sm font-bold uppercase tracking-[0.18em] text-white hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)]"
              >
                <span>Cart</span>
                <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-xs">
                  {totalItems}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
