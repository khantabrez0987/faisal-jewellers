import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, Manrope } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/Navigation";

const headingFont = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const bodyFont = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Faisal Jewellers",
  description:
    "Fine jewelry with a high-conversion storefront: rings, necklaces, earrings, and timeless statement pieces.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="pink"
      className={`${headingFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Navigation />
        <main className="mx-auto flex w-full max-w-7xl flex-grow px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="mt-12 border-t border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--ink)]">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8 grid grid-cols-1 gap-8 md:grid-cols-4">
              <div>
                <h4 className="font-[family:var(--font-archivo)] text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]">
                  About Faisal
                </h4>
                <p className="mt-4 text-sm leading-6 text-[color:var(--muted)]">
                  Crafted for gifting, celebrations, and milestone moments with
                  polished metals, hand-set stones, and timeless silhouettes.
                </p>
              </div>
              <div>
                <h4 className="font-[family:var(--font-archivo)] text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]">
                  Quick Links
                </h4>
                <ul className="mt-4 space-y-2 text-sm text-[color:var(--muted)]">
                  <li><Link href="/" className="hover:text-[color:var(--ink)]">Home</Link></li>
                  <li><Link href="/products" className="hover:text-[color:var(--ink)]">Catalog</Link></li>
                  <li><Link href="/contact" className="hover:text-[color:var(--ink)]">Contact</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-[family:var(--font-archivo)] text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]">
                  Support
                </h4>
                <ul className="mt-4 space-y-2 text-sm text-[color:var(--muted)]">
                  <li><Link href="/contact" className="hover:text-[color:var(--ink)]">Ring sizing</Link></li>
                  <li><Link href="/contact" className="hover:text-[color:var(--ink)]">Returns</Link></li>
                  <li><Link href="/contact" className="hover:text-[color:var(--ink)]">Shipping help</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-[family:var(--font-archivo)] text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]">
                  Contact
                </h4>
                <p className="mt-4 text-sm text-[color:var(--muted)]">hello@faisaljewellers.com</p>
                <p className="text-sm text-[color:var(--muted)]">+1 (800) 555-0148</p>
              </div>
            </div>
            <div className="border-t border-[color:var(--line)] pt-8 text-center text-sm text-[color:var(--muted)]">
              <p>&copy; 2026 Faisal Jewellers. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
