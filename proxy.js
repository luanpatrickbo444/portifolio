import { NextResponse } from "next/server";
export function proxy(request) {
  const headers = new Headers(request.headers);
  headers.set("x-language", request.nextUrl.pathname.split("/")[1]);
  return NextResponse.next({ request: { headers } });
}
export const config = { matcher: ["/pt/:path*", "/en/:path*"] };
