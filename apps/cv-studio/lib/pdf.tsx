import type {Context} from "./context";
import {renderStudioV1,renderStudioV2} from "@repo/cv";
import {templateVersion,type Draft} from "@repo/cv/blocks";
import {verifyLayout} from "@repo/cv/layout";

export function publicLines(context:Context,draft:Draft) {
  return draft.blocks.map(block=>({kind:block.kind,items:block.items.map(item=>{
    const record=context.records.find(r=>r.id===item.recordId);
    if (!record) throw Error("Unknown record");
    return [record.label,record.company,record.dates,record.link,...item.lines.map(l=>l.text)].filter((line):line is string=>Boolean(line));
  })}));
}
const renderers:Record<string,typeof renderStudioV1>={"1":renderStudioV1,"2":renderStudioV2};
export function renderPdf(context:Context,draft:Draft,version:string=templateVersion) {
  const renderer=renderers[version];
  if (!renderer) throw Error("Unknown PDF template version");
  return renderer(context.identity,publicLines(context,draft));
}
export async function layoutIssues(context:Context,draft:Draft,version=templateVersion) {
  return verifyLayout(await renderPdf(context,draft,version), [context.identity.name,context.identity.contact,...publicLines(context,draft).flatMap(b=>[{samePage:[b.kind.toUpperCase(),...(b.items[0] ?? [])]},...b.items.slice(1).flat()])]);
}
