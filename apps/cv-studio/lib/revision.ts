export function revisionConflict(query: URLSearchParams, revision: string) {
  const requested = query.get("v");
  if (requested !== null && requested !== revision) {
    return new Response("Draft revision changed", {status: 409});
  }
}
