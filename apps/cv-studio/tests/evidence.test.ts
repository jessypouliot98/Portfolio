import assert from "node:assert/strict";
import test from "node:test";
import {postingContainsQuote,unsupportedTokens} from "../lib/draft";

void test("numbers, units and names require whole evidence tokens", () => {
  assert.deepEqual(unsupportedTokens("5 5% Ann", "15 15% Anna"), ["5", "5%", "Ann"]);
  assert.deepEqual(unsupportedTokens("5% Ann", "Ann delivered 5%"), []);
  assert.deepEqual(unsupportedTokens("Delivered API 5MB", "delivered api 5mb"), ["API", "5MB"]);
  assert.deepEqual(unsupportedTokens("5", "5%"), ["5"]);
});

void test("posting quotes require eight characters and whole words", () => {
  assert.equal(postingContainsQuote("Typescript", "Type"), false);
  assert.equal(postingContainsQuote("preTypescripted", "Typescript"), false);
  assert.equal(postingContainsQuote("preTypescripted (Typescript)", "Typescript"), true);
});
