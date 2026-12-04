import {revalidatePath} from "next/cache";
import {review} from "../../../lib/review";
import {generate,validateDraft} from "../../../lib/draft";
import {revise} from "../../../lib/runs";
import {layoutIssues} from "../../../lib/pdf";
export const runtime="nodejs";
export const maxDuration=300;
export default async function ReviewPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const {run,context,revision}=await review(id);
  const {draft,flags}=validateDraft(run.draft_json,context,run.posting_text);
  const issues=await layoutIssues(context,draft);
  const matched=new Set(draft.blocks.flatMap(b=>b.items.flatMap(i=>i.lines.flatMap(l=>l.requirementIds))));
  async function update(form:FormData) {
    "use server";
    const current=await review(id);
    if (current.revision!==revision || current.run.status!=="draft") throw Error("Reload the current draft");
    const action=form.get("action"), edited=structuredClone(current.run.draft_json);
    if (action==="approve") {
      if ((await layoutIssues(current.context,edited)).length && !form.has("override")) throw Error("Layout override required");
      await revise(current.run,edited,current.context);
    } else if (action==="regenerate") {
      await revise(current.run,await generate(current.context,current.run.posting_text,d=>layoutIssues(current.context,d)));
    } else {
      edited.blocks.forEach((b,bi)=>b.items.forEach((i,ii)=>i.lines.forEach((l,li)=>{
        l.text=String(form.get([bi,ii,li].join("-"))??"");
      })));
      validateDraft(edited,current.context,current.run.posting_text);
      await revise(current.run,edited);
    }
    revalidatePath("/runs/"+id);
  }
  return <main><h1>{draft.role} · {draft.company}</h1><iframe title="CV preview" src={`/runs/${id}/pdf?v=${revision}`} width="100%" height="600"/>
    <p>{issues.join(" ") || "Layout checks passed."}</p>
    {flags.length>0 && <p>Check wording against evidence: {flags.join(", ")}</p>}
    <h2>Unmatched requirements</h2><ul>{draft.requirements.filter(r=>!matched.has(r.id)).map(r=><li key={r.id}>{r.quote}</li>)}</ul>
    <form action={update}>{draft.blocks.map((b,bi)=><section key={b.kind}><h2>{b.kind}</h2>{b.items.map((item,ii)=><fieldset key={ii}><legend>{context.records.find(r=>r.id===item.recordId)?.label}</legend>
    {item.lines.map((l,li)=><div key={li}><textarea aria-label="CV line" name={[bi,ii,li].join("-")} defaultValue={l.text} readOnly={run.status==="approved"} style={{width:"100%"}}/>
    {run.generated_json && run.generated_json.blocks.find(block=>block.kind===b.kind)?.items.find(original=>original.recordId===item.recordId)?.lines[li]?.text!==l.text && <small>Edited since generation</small>}
    {l.factIds.map(fid=><p key={fid}><strong>{fid}</strong> {context.facts.find(f=>f.id===fid)?.text}</p>)}</div>)}</fieldset>)}</section>)}
    {run.status==="draft" && <button name="action" value="save">Save edits and update preview</button>}</form>
    {run.status==="draft"?<form action={update}>{issues.length>0 && <label><input type="checkbox" name="override"/>Override layout warnings</label>}
    <button name="action" value="approve">Approve saved preview</button><button name="action" value="regenerate">Regenerate</button></form>:
    <a href={`/runs/${id}/pdf?download=1`}>Download approved CV</a>}</main>;
}
