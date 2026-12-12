import assert from "node:assert/strict";
import test from "node:test";
import { EventEmitter } from "node:events";
import { importPosting } from "../lib/posting";

void test("mixed DNS and private IPv6 answers stop before HTTPS", async () => {
  for (const answers of [
    [
      { address: "8.8.8.8", family: 4 },
      { address: "10.0.0.1", family: 4 },
    ],
    [{ address: "::ffff:127.0.0.1", family: 6 }],
    [{ address: "fd00::1", family: 6 }],
  ]) {
    await assert.rejects(
      importPosting(
        "https://example.org",
        async () => answers,
        () => {
          throw Error("Unexpected network call");
        },
      ),
      /Public hosts/,
    );
  }
});
void test("redirect from public IPv6 address is rejected", async () => {
  let calls = 0;
  const request: typeof import("node:https").get = ((
    _url: unknown,
    options: { family: number },
    callback: (r: unknown) => void,
  ) => {
    calls++;
    assert.equal(options.family, 6);
    callback({
      statusCode: 302,
      headers: { location: "https://localhost/" },
      destroy() {},
    });
    return new EventEmitter();
  }) as typeof import("node:https").get;
  await assert.rejects(
    importPosting(
      "https://example.org",
      async () => [{ address: "2606:4700:4700::1111", family: 6 }],
      request,
    ),
    /Paste the posting/,
  );
  assert.equal(calls, 1);
});

import { readFileSync } from "node:fs";
import { Readable } from "node:stream";
import { LinkedInUnavailable, postingSource } from "../lib/posting";

function listing(fixture: string, location?: string, status = 200) {
  const html = readFileSync(
    new URL("./fixtures/linkedin-" + fixture + ".html", import.meta.url),
    "utf8",
  );
  const calls: string[] = [];
  const hosts: string[] = [];
  const resolve = async (host: string) => {
    hosts.push(host);
    return [{ address: "8.8.8.8", family: 4 }];
  };
  const request = ((
    url: URL,
    _options: unknown,
    callback: (r: unknown) => void,
  ) => {
    calls.push(url.href);
    const redirect = url.hostname === "lnkd.in";
    callback(
      Object.assign(Readable.from([Buffer.from(html)]), {
        statusCode: redirect ? 302 : status,
        headers: { "content-type": "text/html; charset=UTF-8", location },
      }),
    );
    return new EventEmitter();
  }) as typeof import("node:https").get;
  return {
    calls,
    hosts,
    read: (source: string) => importPosting(source, resolve, request),
  };
}

const guest = "https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/123456";
void test("LinkedIn view, locale, collections and search links use only the canonical guest endpoint", async () => {
  for (const path of [
    "linkedin.com/jobs/view/123456/?tracking=abc",
    "ca.linkedin.com/jobs/view/product-engineer-123456",
    "www.linkedin.com/jobs/collections/recommended/?currentJobId=123456",
    "fr.linkedin.com/jobs/search/?keywords=x&currentJobId=123456",
  ]) {
    const mock = listing("guest");
    assert.equal(
      await mock.read("https://" + path),
      "Product Engineer\nExample & Co\nToronto, ON\nBuild accessible web applications.\nUse TypeScript.\nReview pull requests.",
    );
    assert.deepEqual(mock.calls, [guest]);
  }
});

void test("short links resolve once and public structured data preserves locations and paragraphs", async () => {
  const mock = listing("public", "https://ca.linkedin.com/jobs/view/123456");
  assert.equal(
    await mock.read("https://lnkd.in/sample"),
    "Designer\nSample Studio\nMontréal, QC\nDesign accessible products for mobile and desktop.\nWork with engineers.",
  );
  assert.deepEqual(mock.calls, ["https://lnkd.in/sample", guest]);
  assert.deepEqual(mock.hosts, ["lnkd.in", "www.linkedin.com"]);
});

void test("short links cannot redirect requests to arbitrary hosts or malformed job URLs", async () => {
  for (const target of [
    "https://127.0.0.1/",
    "https://linkedin.com.example.org/jobs/view/123456",
    "https://lnkd.in/again",
    "https://linkedin.com:8443/jobs/view/123456",
    "https://linkedin.com/jobs/search/?currentJobId=123%2F456",
    "http://linkedin.com/jobs/view/123456",
    "https://user@linkedin.com/jobs/view/123456",
  ]) {
    const mock = listing("guest", target);
    await assert.rejects(
      mock.read("https://lnkd.in/sample"),
      LinkedInUnavailable,
    );
    assert.deepEqual(mock.hosts, ["lnkd.in"]);
  }
});

void test("LinkedIn blocks, sign-in pages and missing IDs prompt for paste", async () => {
  for (const status of [200, 403, 429, 999]) {
    const mock = listing("blocked", undefined, status);
    await assert.rejects(
      mock.read("https://linkedin.com/jobs/view/123456"),
      /Paste the job/,
    );
    assert.deepEqual(mock.calls, [guest]);
  }
  const mock = listing("guest");
  await assert.rejects(
    mock.read("https://linkedin.com/jobs/search/"),
    LinkedInUnavailable,
  );
  assert.deepEqual(mock.calls, []);
});

void test("pasted fallback drops credentialed links and LinkedIn tracking parameters", () => {
  assert.equal(postingSource("https://user@example.org/job"), "");
  assert.equal(postingSource("https://ca.linkedin.com/jobs/search/?currentJobId=123456&tracking=x"), "https://www.linkedin.com/jobs/view/123456");
});
