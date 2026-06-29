import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Log path and timestamp for admin routes
  console.log(`[Middleware Log] Path: ${pathname} | Timestamp: ${new Date().toISOString()}`);

  const adminToken = request.cookies.get("admin_token")?.value;

  if (!adminToken) {
    // Redirect to /?error=admin_only if the admin cookie is missing
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.set("error", "admin_only");
    return NextResponse.redirect(url);
  }

  // Set the custom X-Admin-Visit header
  const response = NextResponse.next();
  response.headers.set("X-Admin-Visit", "true");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
