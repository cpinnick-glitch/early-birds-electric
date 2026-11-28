import { NextResponse, type NextRequest } from "next/server";

// Common wrong ways people type or share our links, mapped to the real page.
const ALIASES: Record<string, string> = {
  "/booking": "/book",
  "/book-online": "/book",
  "/bookonline": "/book",
  "/schedule": "/book",
  "/schedule-online": "/book",
  "/appointment": "/book",
  "/appointments": "/book",
  "/estimate": "/quote",
  "/free-estimate": "/quote",
  "/virtual-estimate": "/quote",
  "/contact-us": "/contact",
};

// Cleans up broken shared links: stray trailing backslashes, spaces or periods (e.g. "/book\"),
// capital letters ("/Book"), and the aliases above. Everything else passes through untouched.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let cleaned = pathname.replace(/(%5C|\\|%20|\s|\.)+$/i, "") || "/";
  if (/[A-Z]/.test(cleaned)) cleaned = cleaned.toLowerCase();
  cleaned = ALIASES[cleaned] ?? cleaned;
  if (cleaned !== pathname) {
    const url = request.nextUrl.clone();
    url.pathname = cleaned;
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  // Page URLs only (skip Next.js files, API routes and real files like /icon.png).
  matcher: ["/((?!_next/|api/|.*\\.[a-zA-Z0-9]{2,5}$).*)"],
};
