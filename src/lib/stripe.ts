import 'server-only';

import Stripe from 'stripe';

declare global {
  var __faisalStripe: Stripe | undefined;
}

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error('Missing STRIPE_SECRET_KEY');
  }

  if (!global.__faisalStripe) {
    global.__faisalStripe = new Stripe(secretKey);
  }

  return global.__faisalStripe;
}
