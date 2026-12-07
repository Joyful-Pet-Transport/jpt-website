import { convexAuthNextjsMiddleware } from "@convex-dev/auth/nextjs/server";
import { NextResponse } from "next/server";

export default convexAuthNextjsMiddleware(async (request) => {
  const isThankYouPage = request.nextUrl.pathname === "/thank-you";
  const hasTicket = request.cookies.get("form_submitted");

  if (isThankYouPage && !hasTicket) {
    return NextResponse.redirect(new URL("/", request.url));
  }
});

export const config = {
  // The following matcher runs middleware on all routes
  // except static assets.
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
