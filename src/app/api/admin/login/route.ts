import { NextRequest, NextResponse } from 'next/server';
import { getAdminCookie, validateAdminPassword } from '@/lib/adminAuth';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password || !validateAdminPassword(password)) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set(getAdminCookie());
    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json({ error: 'Unable to log in' }, { status: 500 });
  }
}
