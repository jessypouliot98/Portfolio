import "./review.css";
import {layouts,chooseLayout} from "@repo/cv/blocks";
import {EditableItem,fieldName} from "./editable-item";
import {revalidatePath} from "next/cache";
import {review} from "../../../lib/review";
import {generate,validateDraft} from "../../../lib/draft";
import {revise} from "../../../lib/runs";
import {layoutIssues} from "../../../lib/pdf";
export const runtime="nodejs";
export const maxDuration=300;
export default async function ReviewPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const {run,context,revision,contextChanged}=await review(id);
  async function update(form:FormData) {
    "use server";
    const current=await review(id);
    if (current.revision!==revision || current.run.status!=="draft") throw Error("Reload the current draft");
    const action=form.get("action"), edited=structuredClone(current.run.draft_json);
    if (current.contextChanged && action!=="regenerate") throw Error("Regenerate against current context first");
    if (action==="approve") {
      if ((await layoutIssues(current.context,edited,current.run.template_version)).length && !form.has("override")) throw Error("Layout override required");
      await revise(current.run,edited,current.context);
    } else if (action==="layout") {
      const layout=layouts.find(l=>l.id===form.get("layoutId"));
      if (!layout || current.run.template_version==="1") throw Error("Layout unavailable");
      edited.selection=chooseLayout(edited.blocks.map(b=>b.kind),layout.id,"Selected by owner during review.");
      edited.fellBack=false;
      await revise(current.run,edited);
    } else if (action==="regenerate") {
      await revise(current.run,await generate(current.context,current.run.posting_text,d=>layoutIssues(current.context,d)),undefined,current.context.hash);
    } else {
      edited.blocks.forEach((b,bi)=>b.items.forEach((i,ii)=>i.lines.forEach((l,li)=>{
        l.text=String(form.get(fieldName(bi,ii,li))??"");
      })));
      validateDraft(edited,current.context,current.run.posting_text);
      await revise(current.run,edited);
    }
    revalidatePath("/runs/"+id);
  }
  if (contextChanged) return <main><h1>{run.draft_json.role} · {run.draft_json.company}</h1>
    <p>The context changed since this draft was generated. Regenerate to review evidence and preview the PDF.</p>
    {run.draft_json.blocks.map(block=><section key={block.kind}><h2>{block.kind}</h2>{block.items.flatMap(item=>item.lines.map((line,i)=><p key={item.recordId+i}>{line.text}</p>))}</section>)}
    <form action={update}><button name="action" value="regenerate">Regenerate against current context</button></form></main>;
  const {draft,flags}=validateDraft(run.draft_json,context,run.posting_text);
  const issues=await layoutIssues(context,draft,run.template_version);
  const matched=new Set(draft.blocks.flatMap(b=>b.items.flatMap(i=>i.lines.flatMap(l=>l.requirementIds))));
  return <main className="cv-review"><h1>{draft.role} · {draft.company}</h1><div className="review-grid"><iframe title="CV preview" src={`/runs/${id}/pdf?v=${revision}`} width="100%" height="600"/><div>
    <p>{run.layout_id} · {run.layout_reason}</p>
    {run.status==="draft" && run.template_version!=="1" && <form action={update}><label>Layout <select name="layoutId" defaultValue={run.layout_id}>{layouts.map(l=><option key={l.id} value={l.id}>{l.purpose}</option>)}</select></label><button name="action" value="layout">Switch and preview</button></form>}
    <p>{issues.join(" ") || "Layout checks passed."}</p>
    <p>The wording check compares numbers, acronyms and capitalized words with cited facts. Review each claim for meaning and accuracy.</p>
    {flags.length>0 && <p>Check wording against evidence: {flags.join(", ")}</p>}
    <h2>Unmatched requirements</h2><ul>{draft.requirements.filter(r=>!matched.has(r.id)).map(r=><li key={r.id}>{r.quote}</li>)}</ul>
    <form action={update}>{draft.blocks.map((b,bi)=><section key={b.kind}><h2>{b.kind}</h2>{b.items.map((item,ii)=><EditableItem key={ii} item={item} context={context} bi={bi} ii={ii} readOnly={run.status==="approved"} hasBaseline={Boolean(run.generated_json)} original={run.generated_json?.blocks.find(block=>block.kind===b.kind)?.items.find(original=>original.recordId===item.recordId)}/>)}</section>)}
    {run.status==="draft" && <button name="action" value="save">Save edits and update preview</button>}</form>
    {run.status==="draft"?<form action={update}>{issues.length>0 && <label><input type="checkbox" name="override"/>Override layout warnings</label>}
    <button name="action" value="approve">Approve saved preview</button><button name="action" value="regenerate">Regenerate</button></form>:
    <a href={`/runs/${id}/pdf?download=1`}>Download approved CV</a>}</div></div></main>;
}
