import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseContext} from "../lib/context";
const sample = readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8");
void test("notes are private unless publishable", () => assert.equal(parseContext(sample.replace(", publishable: true","")).facts.length,0));
void test("orphan facts fail validation", () => assert.throws(() => parseContext(sample.replace("parent: role-a","parent: missing"))));
