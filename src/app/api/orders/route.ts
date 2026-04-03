import { NextRequest, NextResponse } from 'next/server';
import { createOrder } from '@/lib/ordersStore';
import { Order, OrderCustomer, OrderItem } from '@/types';

interface CreateOrderRequest {
  customer: OrderCustomer;
  items: OrderItem[];
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderRequest;

    if (!body.customer || !body.items?.length) {
      return NextResponse.json({ error: 'Missing order data' }, { status: 400 });
    }

    const { customer, items } = body;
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

    const hasMissingField = requiredFields.some((field) => !customer[field]?.trim());

    if (hasMissingField) {
      return NextResponse.json({ error: 'Missing customer fields' }, { status: 400 });
    }

    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 100 ? 0 : 10;
    const total = subtotal + tax + shipping;
    const orderNumber = `FJ-${Date.now().toString().slice(-6)}`;

    const order: Order = {
      id: crypto.randomUUID(),
      orderNumber,
      customer,
      items,
      subtotal,
      tax,
      shipping,
      total,
      paymentStatus: 'paid',
      fulfillmentStatus: 'new',
      createdAt: new Date().toISOString(),
    };

    await createOrder(order);
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
