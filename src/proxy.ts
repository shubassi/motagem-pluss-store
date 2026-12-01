import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["he", "ar"];

/** Sends visitors without a language prefix to /he (or their last chosen language). */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) return NextResponse.next();

  const saved = request.cookies.get("locale")?.value;
  const locale = saved && LOCALES.includes(saved) ? saved : "he";
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip admin, API, Next internals and any file with an extension (images, robots.txt, sitemap.xml...)
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
