import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const password = process.env.CV_STUDIO_PASSWORD;
  if (!password || request.headers.get("authorization") !== "Basic " + btoa("owner:" + password)) {
    return new NextResponse("Sign in as owner", {status: 401, headers: {"WWW-Authenticate": 'Basic realm="CV Studio"', "Cache-Control": "no-store"}});
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
