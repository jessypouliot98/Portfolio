import test from "node:test";
import assert from "node:assert/strict";
import {authenticated} from "../lib/credentials";

void test("owner credentials are compared as UTF-8",()=>{
  const password="résumé🔐";
  const header="Basic "+Buffer.from("owner:"+password).toString("base64");
  assert.equal(authenticated(header,password),true);
  assert.equal(authenticated(header,"wrong"),false);
  assert.equal(authenticated(null,password),false);
  assert.equal(authenticated(header,undefined),false);
});
