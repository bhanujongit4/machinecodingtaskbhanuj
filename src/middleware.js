import { NextResponse } from "next/server";

export function middleware(request) {
  console.log("MIDDLEWARE RUNNING");

  const authCookie = request.cookies.get("auth");

  const isLoggedIn = authCookie?.value === "true";

  if (
    request.nextUrl.pathname.startsWith("/productsjson") &&
    !isLoggedIn
  ) {
    return NextResponse.redirect(
      new URL("/auth", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/productsjson/:path*"],
};