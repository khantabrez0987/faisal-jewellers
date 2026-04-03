import { NextRequest, NextResponse } from 'next/server';
import { getOrderByStripeSessionId, markOrderPaid } from '@/lib/ordersStore';
import { getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get('session_id');

  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    let order = await getOrderByStripeSessionId(sessionId);

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (session.payment_status === 'paid' && order.paymentStatus !== 'paid') {
      order = await markOrderPaid(order.id, {
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null,
      });
    }

    return NextResponse.json({
      orderNumber: order?.orderNumber,
      paymentStatus: order?.paymentStatus,
      customerEmail: order?.customer.email,
    });
  } catch (error) {
    console.error('Fetch checkout session status error:', error);

    if (error instanceof Error && error.message === 'Missing STRIPE_SECRET_KEY') {
      return NextResponse.json(
        { error: 'Stripe is not configured. Add STRIPE_SECRET_KEY first.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ error: 'Failed to fetch checkout status' }, { status: 500 });
  }
}
