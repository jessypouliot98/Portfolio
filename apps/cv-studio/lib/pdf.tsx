import type {Context} from "./context";
import {renderStudioV1,renderStudioV2} from "@repo/cv";
import {templateVersion,layouts,type Draft} from "@repo/cv/blocks";
import {verifyLayout} from "@repo/cv/layout";

export function publicLines(context:Context,draft:Draft) {
  const slots=layouts.find(l=>l.id===draft.selection?.layoutId)?.slots ?? [];
  const rank=(kind:string)=>slots.findIndex(slot=>draft.selection?.placement.some(p=>p.block===kind && p.slot===slot.id));
  return [...draft.blocks].sort((a,b)=>rank(a.kind)-rank(b.kind)).map(block=>({kind:block.kind,items:block.items.map(item=>{
    const record=context.records.find(r=>r.id===item.recordId);
    if (!record) throw Error("Unknown record");
    return [record.label,record.company,record.dates,record.link,...item.lines.map(l=>l.text)].filter((line):line is string=>Boolean(line));
  })}));
}
const renderers:Record<string,typeof renderStudioV2>={"1":renderStudioV1,"2":renderStudioV2};
export function renderPdf(context:Context,draft:Draft,version:string=templateVersion) {
  const renderer=renderers[version];
  if (!renderer) throw Error("Unknown PDF template version");
  return renderer(context.identity,publicLines(context,draft),draft.selection?.layoutId==="project-forward");
}
export async function layoutIssues(context:Context,draft:Draft,version=templateVersion) {
  return verifyLayout(await renderPdf(context,draft,version), [context.identity.name,context.identity.contact,...publicLines(context,draft).flatMap(b=>[{samePage:[b.kind.toUpperCase(),...(b.items[0] ?? [])]},...b.items.slice(1).flat()])]);
}
