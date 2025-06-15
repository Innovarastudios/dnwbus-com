import { NextRequest, NextResponse } from 'next/server';
import { highlightMiddleware } from '@highlight-run/next/server';
import { getAuthServiceFactory } from '@/lib/auth/server';

export async function middleware(request: NextRequest) {
  await highlightMiddleware(request);

  let response = NextResponse.next({
    request,
  });

  const setResponse = (newResponse: NextResponse) => {
    response = newResponse;
  };
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromRequest(
    request,
    setResponse,
  );

  const isUserAuthenticated = await authService.isUserAuthenticated();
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
