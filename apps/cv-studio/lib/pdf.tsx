import React from "react";
import {renderToStream} from "@react-pdf/renderer";
import {studioDocument} from "./document";
import {CvTemplate,registerFonts} from "@repo/cv";
import type {Context} from "./context";
import {renderStudioV1,renderStudioV2} from "@repo/cv";
import {templateVersion,type Draft} from "@repo/cv/blocks";
import {verifyLayout} from "@repo/cv/layout";

const legacySlots = {classic:["main","aside"], "project-forward":["lead","body"]};
const slotsByVersion:Record<string,typeof legacySlots> = {"1":legacySlots,"2":legacySlots,"3":{classic:["main","aside"],"project-forward":["lead","body"]}};
export function publicLines(context:Context,draft:Draft,version=templateVersion) {
  const slots=draft.selection ? slotsByVersion[version][draft.selection.layoutId] : [];
  const rank=(kind:string)=>slots.findIndex(slot=>draft.selection?.placement.some(p=>p.block===kind && p.slot===slot));
  return [...draft.blocks].sort((a,b)=>rank(a.kind)-rank(b.kind)).map(block=>({kind:block.kind,items:block.items.map(item=>{
    const record=context.records.find(r=>r.id===item.recordId);
    if (!record) throw Error("Unknown record");
    return [record.label,record.company,record.dates,record.link,...item.lines.map(l=>l.text)].filter((line):line is string=>Boolean(line));
  })}));
}
const renderers:Record<string,typeof renderStudioV2>={"1":renderStudioV1,"2":renderStudioV2};
export function renderPdf(context:Context,draft:Draft,version:string=templateVersion) {
  if (version==="3") {
    registerFonts();
    const blocks=publicLines(context,draft,version).map(block=>block.kind);
    const aside=blocks.filter(kind=>draft.selection?.layoutId!=="project-forward" && ["strengths","skills","education","languages","interests"].includes(kind));
    return renderToStream(<CvTemplate t={studioDocument(context,draft)} studio={{main:blocks.filter(kind=>!aside.includes(kind)),aside}}/>);
  }
  const renderer=renderers[version];
  if (!renderer) throw Error("Unknown PDF template version");
  return renderer(context.identity,publicLines(context,draft,version),draft.selection?.layoutId==="project-forward");
}
export async function layoutIssues(context:Context,draft:Draft,version=templateVersion) {
  return verifyLayout(await renderPdf(context,draft,version), [context.identity.name,context.identity.contact,...publicLines(context,draft,version).flatMap(b=>[{samePage:[b.kind.toUpperCase(),...(b.items[0] ?? [])]},...b.items.slice(1).flat()])]);
}
