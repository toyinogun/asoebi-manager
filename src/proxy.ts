import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Optimistic cookie check for page redirects only. Real session validation
// happens in every route handler / server layout (defense in depth).
export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/guests/:path*",
    "/aso-ebi/:path*",
    "/events/:path*",
    "/vendors/:path*",
    "/gifts/:path*",
    "/seating/:path*",
    "/export/:path*",
    "/checklist/:path*",
    "/invitations/:path*",
    "/wishlist/:path*",
    "/photos/:path*",
    "/party/:path*",
    "/website/:path*",
  ],
};
