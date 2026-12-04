import React from "react";
import {Document,Page,View,Text,renderToStream} from "@react-pdf/renderer";
import {registerFonts} from "@repo/cv";
import {templateVersion,type Draft} from "@repo/cv/blocks";
import type {Context} from "./context";
import {verifyLayout} from "@repo/cv/layout";

export function publicLines(context:Context,draft:Draft) {
  return draft.blocks.map(block=>({kind:block.kind,items:block.items.map(item=>{
    const record=context.records.find(r=>r.id===item.recordId);
    if (!record) throw Error("Unknown record");
    return [record.label,record.company,record.dates,record.link,...item.lines.map(l=>l.text)].filter((line):line is string=>Boolean(line));
  })}));
}
function renderClassic(context:Context,draft:Draft) {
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
const renderers:Record<string,typeof renderClassic>={[templateVersion]:renderClassic};
export function renderPdf(context:Context,draft:Draft,version:string=templateVersion) {
  const renderer=renderers[version];
  if (!renderer) throw Error("Unknown PDF template version");
  return renderer(context,draft);
}
export async function layoutIssues(context:Context,draft:Draft) {
  return verifyLayout(await renderPdf(context,draft), [context.identity.name,context.identity.contact,...publicLines(context,draft).flatMap(b=>[{samePage:[b.kind.toUpperCase(),...(b.items[0] ?? [])]},...b.items.slice(1).flat()])]);
}
