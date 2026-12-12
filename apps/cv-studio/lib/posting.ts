import { lookup } from "node:dns/promises";
import { get } from "node:https";
import ipaddr from "ipaddr.js";
import { extractPosting } from "./posting-html";

type Resolve = (host: string) => Promise<{ address: string; family: number }[]>;
export class LinkedInUnavailable extends Error {
  constructor() {
    super(
      "LinkedIn did not provide a public job description. Paste the job title, company, location and description below.",
    );
  }
}

function checkUrl(url: URL) {
  if (url.protocol !== "https:" || url.username || url.password || url.port)
    throw Error("Use a public HTTPS URL");
}

function isLinkedIn(url: URL) {
  return (
    url.hostname === "linkedin.com" || url.hostname.endsWith(".linkedin.com")
  );
}

function linkedInJobId(url: URL) {
  checkUrl(url);
  if (!isLinkedIn(url)) throw new LinkedInUnavailable();
  const view = /^\/jobs\/view\/(?:[^/]+-)?(\d+)\/?$/.exec(url.pathname);
  const id =
    view?.[1] ??
    (/^\/jobs\/(search|collections)(\/|$)/.test(url.pathname)
      ? url.searchParams.get("currentJobId")
      : null);
  if (!id || !/^[1-9]\d{0,19}$/.test(id)) throw new LinkedInUnavailable();
  return id;
}

// Pin each connection to a verified address. Only the shortener may return a
// redirect, and its Location is parsed for an ID, never requested directly.
async function readPublic(
  url: URL,
  resolveHost: Resolve,
  requestHttps: typeof get,
) {
  checkUrl(url);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = await resolveHost(host);
  if (
    !addresses.length ||
    addresses.some((a) => ipaddr.process(a.address).range() !== "unicast")
  )
    throw Error("Public hosts only");
  const address = addresses[0];
  return new Promise<string>((resolve, reject) => {
    const request = requestHttps(
      url,
      {
        agent: false,
        family: address.family,
        lookup: (_host, _options, cb) =>
          cb(null, address.address, address.family),
        headers: { Accept: "text/html", "Accept-Language": "en" },
        signal: AbortSignal.timeout(6000),
      },
      (response) => {
        if (url.hostname === "lnkd.in") {
          response.destroy();
          const location = response.headers.location;
          if (
            location &&
            [301, 302, 303, 307, 308].includes(response.statusCode ?? 0)
          )
            resolve(location);
          else reject(new LinkedInUnavailable());
          return;
        }
        if (
          response.statusCode !== 200 ||
          !/^text\/html(?:;|$)/i.test(response.headers["content-type"] ?? "")
        ) {
          response.destroy();
          reject(Error("Paste the posting"));
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        response.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > 1024 * 1024) {
            reject(Error("Posting too large"));
            request.destroy();
          } else chunks.push(chunk);
        });
        response.on("error", reject);
        response.on("end", () =>
          resolve(Buffer.concat(chunks).toString("utf8")),
        );
      },
    );
    request.on("error", reject);
  });
}

export async function importPosting(
  source: string,
  resolveHost: Resolve = (host) => lookup(host, { all: true }),
  requestHttps = get,
) {
  const url = new URL(source);
  const read = (target: URL) => readPublic(target, resolveHost, requestHttps);
  if (!isLinkedIn(url) && url.hostname !== "lnkd.in")
    return extractPosting(await read(url), false);
  try {
    const target =
      url.hostname === "lnkd.in" ? new URL(await read(url), url) : url;
    const guest = new URL(
      "https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/" +
        linkedInJobId(target),
    );
    const text = extractPosting(await read(guest), true);
    if (text.length >= 40) return text;
  } catch {
    // Never expose network details or fall through to generic page text.
  }
  throw new LinkedInUnavailable();
}

// Failed imports may still have a pasted posting. Never persist URL credentials.
export function postingSource(source: string) {
  try {
    const url = new URL(source);
    checkUrl(url);
    url.hash = "";
    if (isLinkedIn(url)) {
      const id = linkedInJobId(url);
      return "https://www.linkedin.com/jobs/view/" + id;
    }
    return url.href;
  } catch {
    return "";
  }
}
