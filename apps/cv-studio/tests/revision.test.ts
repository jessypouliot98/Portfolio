import assert from "node:assert/strict";
import test from "node:test";
import {revisionConflict} from "../lib/revision";

void test("PDF previews reject stale revisions and allow current or unversioned URLs", () => {
  assert.equal(revisionConflict(new URLSearchParams("v=old"), "current")?.status, 409);
  assert.equal(revisionConflict(new URLSearchParams("v=current"), "current"), undefined);
  assert.equal(revisionConflict(new URLSearchParams(), "current"), undefined);
});
