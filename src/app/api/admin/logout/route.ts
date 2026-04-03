import { NextResponse } from 'next/server';
import { getExpiredAdminCookie } from '@/lib/adminAuth';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(getExpiredAdminCookie());
  return response;
}
