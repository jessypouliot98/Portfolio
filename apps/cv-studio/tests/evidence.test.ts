import assert from "node:assert/strict";
import test from "node:test";
import {unsupportedTokens} from "../lib/draft";

void test("numbers, units and names require whole evidence tokens", () => {
  assert.deepEqual(unsupportedTokens("5 5% Ann", "15 15% Anna"), ["5", "5%", "Ann"]);
  assert.deepEqual(unsupportedTokens("5% Ann", "Ann delivered 5%"), []);
  assert.deepEqual(unsupportedTokens("5", "5%"), ["5"]);
});
