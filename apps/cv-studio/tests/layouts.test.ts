import assert from "node:assert/strict";
import test from "node:test";
import {buffer} from "node:stream/consumers";
import {readFileSync,writeFileSync} from "node:fs";
import {createCanvas,loadImage} from "@napi-rs/canvas";
import {getDocument} from "pdfjs-dist/legacy/build/pdf.mjs";
import {chooseLayout,layouts,validSelection,type Draft} from "@repo/cv/blocks";
import {parseContext} from "../lib/context";
import {layoutIssues,publicLines,renderPdf} from "../lib/pdf";

const context=parseContext(readFileSync(new URL("../context.example.yaml",import.meta.url),"utf8"));
const kinds=["experience","projects","skills"] as const;
const records=kinds.map(kind=>({id:kind,kind,label:kind+" record"}));
const fixture={...context,records};
for (const layout of layouts) {
  void test(layout.id+" renders its slots and detects extreme content",async()=>{
    const selection=chooseLayout([...kinds],layout.id,"Fixture");
    const draft:Draft={selection,company:"Example",role:"Developer",requirements:[],blocks:kinds.map(kind=>({
      kind,items:[{recordId:kind,lines:[{text:"Documented accessible components.",factIds:["sample"],requirementIds:[]}]}]
    }))};
    if (layout.id==="project-forward") assert.deepEqual(publicLines(fixture,draft,"2").map(block=>block.kind),["projects","experience","skills"]);
    assert.ok(validSelection(selection,[...kinds]));
    assert.equal(validSelection({...selection,layoutId:"missing"},[...kinds]),false);
    assert.equal(validSelection({...selection,placement:[]},[...kinds]),false);
    assert.deepEqual(await layoutIssues(fixture,draft),[]);
    const oversized={...fixture,identity:{...fixture.identity,name:"X".repeat(10000)}};
    assert.ok((await layoutIssues(oversized,draft)).length);
    const pdf=getDocument({data:new Uint8Array(await buffer(await renderPdf(fixture,draft)))});
    try {
      const page=await (await pdf.promise).getPage(1);
      const viewport=page.getViewport({scale:0.5});
      const canvas=createCanvas(viewport.width,viewport.height);
      await page.render({canvas:canvas as unknown as HTMLCanvasElement,viewport}).promise;
      const path=new URL("./fixtures/"+layout.id+".png",import.meta.url);
      if (process.env.UPDATE_CV_SNAPSHOTS==="1") {
        writeFileSync(path,canvas.toBuffer("image/png"));
        return;
      }
      const expected=createCanvas(canvas.width,canvas.height);
      expected.getContext("2d").drawImage(await loadImage(readFileSync(path)),0,0);
      const pixels=(c:typeof canvas)=>c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      const actual=pixels(canvas),baseline=pixels(expected);
      let mismatch=0;
      for(let i=0;i<actual.length;i+=4) if(Math.abs(actual[i]-baseline[i])>32) mismatch++;
      assert.ok(mismatch<canvas.width*canvas.height*0.001,"Raster differs from "+layout.id+" fixture");
    } finally {await pdf.destroy();}
  });
}
