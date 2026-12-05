import test from "node:test";
import assert from "node:assert/strict";
import {NextRequest} from "next/server";
import {getDocument} from "pdfjs-dist/legacy/build/pdf.mjs";
import {GET} from "../../website/src/app/[lang]/pdf/[version]/cv/route";

void test("public React CV serves its versioned attachment and visible text",async()=>{
  const params=Promise.resolve({lang:"en",version:"react"});
  const url="https://example.org/en/pdf/react/cv";
  const response=await GET(new NextRequest(url+"?download=1"),{params});
  assert.equal(response.headers.get("content-type"),"application/pdf");
  assert.equal(response.headers.get("content-disposition"),'attachment; filename="CV Jessy Pouliot - React (en).pdf"');
  const task=getDocument({data:new Uint8Array(await response.arrayBuffer())});
  try {
    const page=await (await task.promise).getPage(1);
    const text=(await page.getTextContent()).items.map(i=>"str" in i?i.str:"").join(" ");
    assert.match(text,/JESSY POULIOT/i);
    assert.match(text,/Senior React & React Native Developer/i);
  } finally {await task.destroy();}
  const inline=await GET(new NextRequest(url),{params});
  assert.equal(inline.headers.get("content-disposition"),"");
  await inline.arrayBuffer();
});
