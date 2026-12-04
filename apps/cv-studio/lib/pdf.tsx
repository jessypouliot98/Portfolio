import React from "react";
import {Document,Page,View,Text,renderToStream} from "@react-pdf/renderer";
import {registerFonts} from "@repo/cv";
import type {Draft} from "@repo/cv/blocks";
import type {Context} from "./context";
import {buffer} from "node:stream/consumers";

export function publicLines(context:Context,draft:Draft) {
  return draft.blocks.map(block=>({kind:block.kind,items:block.items.map(item=>{
    const record=context.records.find(r=>r.id===item.recordId);
    if (!record) throw Error("Unknown record");
    return [record.label,record.company,record.dates,record.link,...item.lines.map(l=>l.text)].filter((line):line is string=>Boolean(line));
  })}));
}
export function renderPdf(context:Context,draft:Draft) {
  registerFonts();
  return renderToStream(<Document><Page size="LETTER" style={{padding:38,fontFamily:"Roboto",fontSize:10,lineHeight:1.35}}>
    <Text style={{fontSize:22,fontWeight:700}}>{context.identity.name}</Text>
    <Text>{context.identity.contact}</Text>
    {publicLines(context,draft).map(b=><View key={b.kind}>
      <Text minPresenceAhead={32} style={{marginTop:12,fontSize:14,fontWeight:700}}>{b.kind.toUpperCase()}</Text>
      {b.items.map((lines,i)=><View wrap={false} key={i} style={{marginTop:5}}>
        {lines.map((line,j)=><Text key={j} style={{fontWeight:j===0?500:400}}>{line}</Text>)}
      </View>)}
    </View>)}
  </Page></Document>);
}
export async function layoutIssues(context:Context,draft:Draft) {
  const {getDocument}=await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task=getDocument({data:new Uint8Array(await buffer(await renderPdf(context,draft))),useSystemFonts:false});
  const pdf=await task.promise;
  try {
    const issues:string[]=[];
    if (pdf.numPages>2) issues.push("Exceeds two pages.");
    let text="";
    for (let i=1;i<=pdf.numPages;i++) {
      const page=await pdf.getPage(i);
      for (const item of (await page.getTextContent()).items) if ("str" in item) {
        text+=item.str;
        const [x,y]=item.transform.slice(4);
        if (x<0 || y<0 || x+item.width>page.view[2]+1 || y>page.view[3]) issues.push("Text exceeds page bounds.");
      }
    }
    const normalize=(s:string)=>s.normalize("NFKC").replace(/\s/g,"");
    let remaining=normalize(text);
    for (const line of [context.identity.name,context.identity.contact,...publicLines(context,draft).flatMap(b=>[b.kind.toUpperCase(),...b.items.flat()])]) {
      const needle=normalize(line), offset=remaining.indexOf(needle);
      if (offset<0) {issues.push("Missing or reordered text.");break;}
      remaining=remaining.slice(offset+needle.length);
    }
    return [...new Set(issues)];
  } finally { await task.destroy(); }
}
