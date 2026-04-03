import { NextRequest, NextResponse } from 'next/server';
import { getListedProducts } from '@/lib/productsStore';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const category = searchParams.get('category');

    let products = await getListedProducts();

    if (id) {
      products = products.filter((p) => p.id === id);
    }

    if (category) {
      products = products.filter((p) => p.category === category);
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error('Products API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
