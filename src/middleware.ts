import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function getRoleFromToken(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonStr);
    return payload?.role || null;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get('apex_token')?.value;
  let role = request.cookies.get('apex_role')?.value;

  if (!role && token) {
    role = getRoleFromToken(token) || undefined;
  }

  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isCustomerRoute = pathname.startsWith('/customer');
  const isStaffRoute = pathname.startsWith('/staff');
  const isAdminRoute = pathname.startsWith('/admin');
  const isProtectedRoute = isCustomerRoute || isStaffRoute || isAdminRoute;

  // 1. Unauthenticated users trying to access protected dashboards
  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated users trying to access login/register pages -> redirect to role dashboard
  if (isAuthRoute && token) {
    if (role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    if (role === 'STAFF') {
      return NextResponse.redirect(new URL('/staff', request.url));
    }
    return NextResponse.redirect(new URL('/customer', request.url));
  }

  // 3. Authenticated users attempting to access dashboards belonging to other roles
  if (isProtectedRoute && token && role) {
    if (role === 'CUSTOMER') {
      if (isAdminRoute || isStaffRoute) {
        return NextResponse.redirect(new URL('/customer', request.url));
      }
    } else if (role === 'STAFF') {
      if (isAdminRoute || isCustomerRoute) {
        return NextResponse.redirect(new URL('/staff', request.url));
      }
    } else if (role === 'ADMIN') {
      if (isCustomerRoute || isStaffRoute) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/customer/:path*',
    '/staff/:path*',
    '/admin/:path*',
    '/login',
    '/register',
  ],
};
