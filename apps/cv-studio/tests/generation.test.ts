import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseContext} from "../lib/context";
import {generate} from "../lib/draft";
void test("Gemini receives public evidence and retries malformed output once", async t=>{
  const fetchMock=t.mock.method(globalThis,"fetch",async (_url:string,init:RequestInit)=>{
    assert.match(String(init.body),/responseJsonSchema/);
    assert.doesNotMatch(String(init.body),/riley@example/);
    return Response.json({candidates:[{content:{parts:[{text:"{}"}]}}]});
  });
  process.env.GEMINI_API_KEY="mock";process.env.GEMINI_MODEL="mock";
  const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
  await assert.rejects(generate(context,"Test posting",()=>Promise.resolve([])));
  assert.equal(fetchMock.mock.callCount(),2);
});

void test("valid evidence produces a draft with an unmatched requirement in one call",async t=>{
  const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
  const draft={company:"Example",role:"Developer",requirements:[{id:"q1",quote:"Bilingual"}],blocks:[
    {kind:"experience",items:[{recordId:"role-a",lines:[{text:context.facts[0].text,factIds:["role-a.docs"],requirementIds:[]}]}]}
  ]};
  const mock=t.mock.method(globalThis,"fetch",()=>Promise.resolve(Response.json({candidates:[{content:{parts:[{text:JSON.stringify(draft)}]}}]})));
  process.env.GEMINI_API_KEY="mock";process.env.GEMINI_MODEL="mock";
  assert.deepEqual(await generate(context,"Bilingual",()=>Promise.resolve([])),draft);
  assert.equal(mock.mock.callCount(),1);
});
