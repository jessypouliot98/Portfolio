import { NextRequest, NextResponse } from "next/server";

import {authenticated} from "./lib/credentials";

export const config={runtime:"nodejs"};

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/healthz") return NextResponse.next();
  const password = process.env.CV_STUDIO_PASSWORD;
  if (!authenticated(request.headers.get("authorization"),password)) {
    return new NextResponse("Sign in as owner", {status: 401, headers: {"WWW-Authenticate": 'Basic realm="CV Studio", charset="UTF-8"', "Cache-Control": "no-store"}});
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
