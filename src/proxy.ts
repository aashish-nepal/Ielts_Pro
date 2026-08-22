import { NextResponse } from "next/server";
import { auth } from "@/server/auth";

const authRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = Boolean(req.auth);
  const isAppRoute = pathname.startsWith("/dashboard") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/practice") ||
    pathname.startsWith("/mock-tests") ||
    pathname.startsWith("/vocabulary") ||
    pathname.startsWith("/grammar") ||
    pathname.startsWith("/study-plan") ||
    pathname.startsWith("/progress") ||
    pathname.startsWith("/coach") ||
    pathname.startsWith("/achievements") ||
    pathname.startsWith("/leaderboard") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/billing");
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAppRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute) {
    const role = req.auth?.user?.role;
    if (!isLoggedIn || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  if (authRoutes.includes(pathname) && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
