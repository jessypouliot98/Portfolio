import assert from "node:assert/strict";
import test from "node:test";
import {EventEmitter} from "node:events";
import {importPosting} from "../lib/posting";

void test("mixed DNS and private IPv6 answers stop before HTTPS",async()=>{
  for (const answers of [
    [{address:"8.8.8.8",family:4},{address:"10.0.0.1",family:4}],
    [{address:"::ffff:127.0.0.1",family:6}],
    [{address:"fd00::1",family:6}]
  ]) {
    await assert.rejects(importPosting("https://example.org",async()=>answers,()=>{throw Error("Unexpected network call");}),/Public hosts/);
  }
});
void test("redirect from public IPv6 address is rejected",async()=>{
  let calls=0;
  const request:typeof import("node:https").get=((_url:unknown,options:{family:number},callback:(r:unknown)=>void)=>{
    calls++;
    assert.equal(options.family,6);
    callback({statusCode:302,headers:{location:"https://localhost/"},destroy(){}});
    return new EventEmitter();
  }) as typeof import("node:https").get;
  await assert.rejects(importPosting("https://example.org",async()=>[{address:"2606:4700:4700::1111",family:6}],request),/Paste the posting/);
  assert.equal(calls,1);
});
