import { NextRequest, NextResponse } from 'next/server';
import { checkAuthInMiddleware } from '@/lib/auth/middleware';

export default async function proxy(request: NextRequest) {
  // Create a response object that we'll modify
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const isUserAuthenticated = await checkAuthInMiddleware(request, response);

  if (!isUserAuthenticated && request.nextUrl.pathname.startsWith('/portal')) {
    // no user, potentially respond by redirecting the user to the login page
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
