import { NextResponse, type NextRequest } from "next/server";
import { CONSOLE_COOKIE } from "@/server/cookies";
import { CONSOLE_RETURN_HEADER, loginHref } from "@/lib/login-return";
import { readSessionToken } from "@/server/token-cookie";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(CONSOLE_COOKIE)?.value;
  if (!token) return redirectLogin(request);

  try {
    await readSessionToken(token);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(CONSOLE_RETURN_HEADER, request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.next({ request: { headers: requestHeaders } });
  } catch {
    const response = redirectLogin(request);
    response.cookies.delete(CONSOLE_COOKIE);
    return response;
  }
}

function redirectLogin(request: NextRequest) {
  const next = request.nextUrl.pathname + request.nextUrl.search;
  return NextResponse.redirect(new URL(loginHref(next), request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|realms|login|callback).*)"],
};
