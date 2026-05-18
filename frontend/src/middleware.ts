import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isAuthenticated = !!req.auth;
  const role = req.auth?.user?.role;

  const isDashboardRoute = nextUrl.pathname.startsWith("/dashboard");
  const isAdminRoute = nextUrl.pathname.startsWith("/dashboard/admin");
  const isDoctorRoute = nextUrl.pathname.startsWith("/dashboard/doctor");

  // If trying to access any dashboard route without being logged in
  if (isDashboardRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // If logged in but trying to access admin route without admin role
  if (isAdminRoute && role !== "admin") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  // If logged in but trying to access doctor route without doctor role
  if (isDoctorRoute && role !== "doctor") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  // Allow the request to proceed if all checks pass
  return NextResponse.next();
});

// Configure the matcher to apply middleware only to specific routes
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
