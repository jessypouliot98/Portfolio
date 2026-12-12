import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseContext} from "../lib/context";
import {generate,toGeminiSchema} from "../lib/draft";
const gemini=(output:unknown)=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(output)}]}}]});
void test("Gemini receives public evidence and retries malformed output once", async t=>{
  const fetchMock=t.mock.method(globalThis,"fetch",async (_url:string,init:RequestInit)=>{
    assert.match(String(init.body),/responseJsonSchema/);
    assert.doesNotMatch(String(init.body),/riley@example/);
    return gemini({});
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
  const mock=t.mock.method(globalThis,"fetch",()=>Promise.resolve(gemini(draft)));
  process.env.GEMINI_API_KEY="mock";process.env.GEMINI_MODEL="mock";
  const {selection,fellBack,...generated}=await generate(context,"Bilingual",()=>Promise.resolve([]));
  assert.equal(selection?.layoutId,"classic");
  assert.equal(fellBack,true);
  const matched = new Set(generated.blocks.flatMap(block => block.items.flatMap(item => item.lines.flatMap(line => line.requirementIds))));
  assert.deepEqual(generated.requirements.filter(requirement => !matched.has(requirement.id)), [{id:"q1",quote:"Bilingual"}]);
  assert.deepEqual(generated,draft);
  assert.equal(mock.mock.callCount(),1);
});

void test("two layout failures shorten once then select the default layout",async t=>{
  const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
  const input={company:"Example",role:"Developer",requirements:[],selection:{
    layoutId:"project-forward",rationale:"Prioritize independent work.",placement:[{block:"experience",slot:"body"}]
  },blocks:[{kind:"experience",items:[{recordId:"role-a",lines:[
    {text:context.facts[0].text,factIds:["role-a.docs"],requirementIds:[]}
  ]}]}]};
  const mock=t.mock.method(globalThis,"fetch",()=>Promise.resolve(gemini(input)));
  process.env.GEMINI_API_KEY="mock";process.env.GEMINI_MODEL="mock";
  const result=await generate(context,"Developer",draft=>{
    assert.equal(draft.selection?.layoutId,"project-forward");
    return Promise.resolve(["Exceeds two pages."]);
  });
  assert.equal(mock.mock.callCount(),2);
  assert.equal(result.selection?.layoutId,"classic");
  assert.equal(result.fellBack,true);
});

void test("Gemini HTTP failures are not retried",async t=>{
  const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
  const mock=t.mock.method(globalThis,"fetch",()=>Promise.resolve(new Response("quota",{status:429})));
  process.env.GEMINI_API_KEY="mock";process.env.GEMINI_MODEL="mock";
  await assert.rejects(generate(context,"Developer",()=>Promise.resolve([])),/status 429/);
  assert.equal(mock.mock.callCount(),1);
});

void test("Gemini schema uses one-value enums instead of const",()=>{
  assert.deepEqual(toGeminiSchema({$schema:"x",properties:{kind:{const:"experience"}},anyOf:[{const:1}]}),
    {properties:{kind:{enum:["experience"]}},anyOf:[{enum:[1]}]});
});

void test("a transient Gemini 503 is retried once",async t=>{
  const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
  process.env.GEMINI_API_KEY="mock";process.env.GEMINI_MODEL="mock";process.env.GEMINI_RETRY_DELAY_MS="0";
  const mock=t.mock.method(globalThis,"fetch",()=>Promise.resolve(new Response("busy",{status:503})));
  await assert.rejects(generate(context,"Developer",()=>Promise.resolve([])),/status 503/);
  assert.equal(mock.mock.callCount(),2);
});

void test("a truncated answer is retried with truncation feedback",async t=>{
  const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
  process.env.GEMINI_API_KEY="mock";process.env.GEMINI_MODEL="mock";
  const bodies:string[]=[];
  t.mock.method(globalThis,"fetch",(_url:string,init:RequestInit)=>{
    bodies.push(String(init.body));
    return Promise.resolve(Response.json({candidates:[{finishReason:"MAX_TOKENS",content:{parts:[{text:"{\"comp"}]}}]}));
  });
  await assert.rejects(generate(context,"Developer",()=>Promise.resolve([])));
  assert.equal(bodies.length,2);
  assert.match(bodies[1],/cut off/);
});

void test("transport failures stop immediately and private records stay local", async t => {
  const context = parseContext(readFileSync(new URL("../context.example.yaml", import.meta.url), "utf8"));
  context.records.push({...context.records[0], id:"hidden", label:"Private employer"});
  context.facts.push({id:"secret", parent:"hidden", text:"Private note", publishable:false});
  process.env.GEMINI_API_KEY = "mock";
  process.env.GEMINI_MODEL = "mock";
  const bodies: string[] = [];
  t.mock.method(globalThis, "fetch", (_url:string, init:RequestInit) => {
    bodies.push(String(init.body));
    return Promise.reject(Error("offline"));
  });
  await assert.rejects(generate(context, "Developer", async () => []), /Could not reach Gemini/);
  assert.equal(bodies.length, 1);
  assert.doesNotMatch(bodies[0], /Private employer|Private note|riley@example/);
});
