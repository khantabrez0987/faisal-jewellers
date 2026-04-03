import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '@/lib/productsStore';
import { createOrder, setOrderStripeSessionId } from '@/lib/ordersStore';
import { calculateOrderTotals } from '@/lib/pricing';
import { getStripe } from '@/lib/stripe';
import { Order, OrderCustomer, OrderItem } from '@/types';

export const runtime = 'nodejs';

interface CheckoutSessionRequest {
  customer: OrderCustomer;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

function getBaseUrl(request: NextRequest) {
  return process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
}

function toAbsoluteImageUrl(src: string, baseUrl: string) {
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }

  return new URL(src, baseUrl).toString();
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutSessionRequest;

    if (!body.customer || !body.items?.length) {
      return NextResponse.json({ error: 'Missing checkout data' }, { status: 400 });
    }

    const requiredFields: Array<keyof OrderCustomer> = [
      'firstName',
      'lastName',
      'email',
      'streetAddress',
      'city',
      'state',
      'postalCode',
      'country',
    ];

    const hasMissingField = requiredFields.some((field) => !body.customer[field]?.trim());

    if (hasMissingField) {
      return NextResponse.json({ error: 'Missing customer fields' }, { status: 400 });
    }

    const orderItems: OrderItem[] = [];

    for (const item of body.items) {
      if (!item.productId || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        return NextResponse.json({ error: 'Invalid cart items' }, { status: 400 });
      }

      const product = await getProductById(item.productId, true);

      if (!product || !product.inStock || !product.isListed) {
        return NextResponse.json({ error: 'One or more items are unavailable' }, { status: 400 });
      }

      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      });
    }

    const baseUrl = getBaseUrl(request);
    const totals = calculateOrderTotals(orderItems);
    const order: Order = {
      id: crypto.randomUUID(),
      orderNumber: `FJ-${Date.now().toString().slice(-6)}`,
      customer: body.customer,
      items: orderItems,
      subtotal: totals.subtotal,
      tax: totals.tax,
      shipping: totals.shipping,
      total: totals.total,
      paymentStatus: 'pending',
      fulfillmentStatus: 'new',
      createdAt: new Date().toISOString(),
      stripeSessionId: null,
      stripePaymentIntentId: null,
    };

    await createOrder(order);

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout/cancel`,
      customer_email: body.customer.email,
      client_reference_id: order.orderNumber,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
      line_items: [
        ...orderItems.map((item) => ({
          quantity: item.quantity,
          price_data: {
            currency: 'usd',
            unit_amount: Math.round(item.price * 100),
            product_data: {
              name: item.name,
              images: [toAbsoluteImageUrl(item.image, baseUrl)],
            },
          },
        })),
        ...(totals.taxCents > 0
          ? [{
              quantity: 1,
              price_data: {
                currency: 'usd',
                unit_amount: totals.taxCents,
                product_data: {
                  name: 'Estimated tax',
                },
              },
            }]
          : []),
        ...(totals.shippingCents > 0
          ? [{
              quantity: 1,
              price_data: {
                currency: 'usd',
                unit_amount: totals.shippingCents,
                product_data: {
                  name: 'Shipping',
                },
              },
            }]
          : []),
      ],
    });

    await setOrderStripeSessionId(order.id, session.id);

    return NextResponse.json({
      checkoutUrl: session.url,
    });
  } catch (error) {
    console.error('Create checkout session error:', error);

    if (error instanceof Error && error.message === 'Missing STRIPE_SECRET_KEY') {
      return NextResponse.json(
        { error: 'Stripe is not configured. Add STRIPE_SECRET_KEY first.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ error: 'Failed to start checkout' }, { status: 500 });
  }
}
