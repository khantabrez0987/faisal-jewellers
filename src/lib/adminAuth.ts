import 'server-only';

import crypto from 'crypto';
import { NextRequest } from 'next/server';

const ADMIN_COOKIE_NAME = 'fj-admin-session';
const DEFAULT_ADMIN_PASSWORD = 'faisal-admin';

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
}

function getSessionToken() {
  return crypto
    .createHash('sha256')
    .update(`faisal-jewellers:${getAdminPassword()}`)
    .digest('hex');
}

export function isAdminRequest(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return token === getSessionToken();
}

export function validateAdminPassword(password: string) {
  return password === getAdminPassword();
}

export function getAdminCookie() {
  return {
    name: ADMIN_COOKIE_NAME,
    value: getSessionToken(),
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function getExpiredAdminCookie() {
  return {
    name: ADMIN_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}
