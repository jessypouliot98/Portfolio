import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseContext } from "../lib/context";
import { layoutIssues } from "../lib/pdf";
import type { Draft } from "@repo/cv/blocks";
import {importPosting} from "../lib/posting";
const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
const draft:Draft={company:"Example",role:"Developer",requirements:[],blocks:[{kind:"experience",items:[{recordId:"role-a",lines:[{text:"Documented setup.",factIds:["role-a.docs"],requirementIds:[]}]}]}]};
void test("rendered lines fit and survive extraction",async()=>assert.deepEqual(await layoutIssues(context,draft),[]));
void test("extreme unbroken content triggers layout review",async()=>assert.ok((await layoutIssues({...context,identity:{...context.identity,name:"X".repeat(10000)}},draft)).length));
void test("private posting destinations are rejected before connection",async()=>{await assert.rejects(importPosting("https://127.0.0.1"),/Public hosts/);});

void test("a tall first item pushed past its heading requires layout review",async()=>{
  const tall=structuredClone(draft);
  const item=tall.blocks[0].items[0];
  item.lines=Array.from({length:65},(_,index)=>({...item.lines[0],text:"Documented accessible component "+index+"."}));
  assert.ok((await layoutIssues(context,tall)).includes("Heading and first item span pages."));
});

void test("approval snapshot renders with its stored template after source facts change",async()=>{
  const {approvalSnapshot}=await import("../lib/runs");
  const source=structuredClone(context);
  source.records.push({...source.records[0],id:"unused",label:"Unused role"});
  const frozen=JSON.parse(JSON.stringify(approvalSnapshot(draft,source)));
  source.records[0].label="Renamed role";
  assert.equal(frozen.records.length,1);
  assert.equal(frozen.records[0].label,context.records[0].label);
  const snapshotContext={...frozen,schemaVersion:1,hash:context.hash,voice:""};
  for(const version of ["1","2","3"]) assert.deepEqual(await layoutIssues(snapshotContext,draft,version),[]);
});
