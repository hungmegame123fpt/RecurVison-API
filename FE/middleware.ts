import { NextRequest, NextResponse } from "next/server";

// Define protected routes for user and admin
const protectedUserRoutes = ["/user"];
const protectedAdminRoutes = ["/admin"];

function isProtectedRoute(pathname: string, routes: string[]) {
  return routes.some((route) => pathname.startsWith(route));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Check user role from various possible sources
  let userRole: string | undefined;

  // Try all possible cookie names for role
  const possibleRoleCookies = [
    "user_role",
    "role",
    "user-role",
    "auth-role",
    "auth_role",
  ];

  // Check each possible cookie name
  for (const cookieName of possibleRoleCookies) {
    const value = request.cookies.get(cookieName)?.value;
    if (value) {
      userRole = value;
      break;
    }
  }

  // Try to get from request headers for testing
  if (!userRole) {
    const authHeader = request.headers.get("Authorization");
    if (authHeader && authHeader.includes("role=")) {
      const match = authHeader.match(/role=([^;]+)/);
      if (match && match[1]) {
        userRole = match[1];
      }
    }
  }

  // Protect /user routes - only for authenticated users with Member role
  if (isProtectedRoute(pathname, protectedUserRoutes)) {
    // If not authenticated, redirect to login
    if (!userRole) {
      const loginUrl = new URL("/auth", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // If authenticated but no role or wrong role, redirect to home page
    if (!userRole || userRole !== "Member") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Protect /admin routes - only for authenticated users with Admin role
  if (isProtectedRoute(pathname, protectedAdminRoutes)) {
    // If not authenticated, redirect to login
    if (!userRole) {
      const loginUrl = new URL("/auth", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (userRole !== "Admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Important: Make sure this format is exactly as Next.js expects
  matcher: ["/user/:path*", "/admin/:path*"],
};
