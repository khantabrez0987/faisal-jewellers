import { OrderItem } from '@/types';

function roundCents(value: number) {
  return Math.round(value);
}

export function formatAmountFromCents(cents: number) {
  return cents / 100;
}

export function calculateOrderTotals(items: Pick<OrderItem, 'price' | 'quantity'>[]) {
  const subtotalCents = items.reduce(
    (total, item) => total + roundCents(item.price * 100) * item.quantity,
    0
  );
  const taxCents = roundCents(subtotalCents * 0.1);
  const shippingCents = subtotalCents > 10000 ? 0 : 1000;
  const totalCents = subtotalCents + taxCents + shippingCents;

  return {
    subtotal: formatAmountFromCents(subtotalCents),
    tax: formatAmountFromCents(taxCents),
    shipping: formatAmountFromCents(shippingCents),
    total: formatAmountFromCents(totalCents),
    subtotalCents,
    taxCents,
    shippingCents,
    totalCents,
  };
}
