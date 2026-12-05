// Unauthenticated liveness probe for the container healthcheck. Reveals nothing.
export const dynamic = "force-dynamic";
export function GET() {
  return new Response("ok", {headers: {"Cache-Control": "no-store"}});
}
