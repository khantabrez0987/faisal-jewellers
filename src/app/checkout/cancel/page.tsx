import Link from 'next/link';

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-2xl w-full text-center py-20 bg-white border border-[color:var(--line)] rounded-3xl p-12 shadow-lg">
        <h1 className="text-5xl font-black text-gray-900 mb-4">Checkout Canceled</h1>
        <p className="text-gray-700 mb-8 leading-relaxed">
          Your cart is still available. You can review it and try payment again whenever you are ready.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/checkout"
            className="inline-flex items-center justify-center bg-gradient-to-r from-purple-400 to-pink-400 text-white px-10 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-purple-300/50 transition-all duration-300 transform hover:scale-105"
          >
            Return to Checkout
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center justify-center rounded-full border border-[color:var(--line)] px-8 py-4 font-bold text-[color:var(--ink)]"
          >
            View Cart
          </Link>
        </div>
      </div>
    </div>
  );
}
