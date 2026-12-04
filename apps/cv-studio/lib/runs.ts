import type {Context} from "./context";
import postgres from "postgres";
import type { Draft } from "@repo/cv/blocks";
import { templateVersion } from "@repo/cv/blocks";

let client: ReturnType<typeof postgres>;
function sql() {
  if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL");
  return client ??= postgres(process.env.DATABASE_URL,{max:2,prepare:false});
}
export interface Run {
  id:string; posting_text:string; source_url:string|null; context_hash:string;
  approval_snapshot:Pick<Context,"identity"|"records"|"facts">|null; layout_id:string; layout_reason:string; fell_back:boolean; generated_json:Draft|null; draft_json:Draft; status:"draft"|"approved"; template_version:string;
}
export async function createRun(posting:string, url:string, hash:string, draft:Draft) {
  const db = sql();
  const [row] = await db<{id:string}[]>`INSERT INTO runs(posting_text,source_url,context_hash,draft_json,generated_json,status,template_version,layout_id,layout_reason,fell_back)
    VALUES (${posting},${url || null},${hash},${db.json(draft)},${db.json(draft)},'draft',${templateVersion},${draft.selection?.layoutId ?? 'classic'},${draft.selection?.rationale ?? ''},${draft.fellBack ?? false}) RETURNING id`;
  return row.id;
}
export async function getRun(id:string) {
  const [run] = await sql()<Run[]>`SELECT * FROM runs WHERE id=${id}`;
  if (!run) throw Error("Run or template unavailable");
  return run;
}
export function approvalSnapshot(draft:Draft,context:Context) {
  const recordIds=new Set(draft.blocks.flatMap(b=>b.items.map(i=>i.recordId)));
  const factIds=new Set(draft.blocks.flatMap(b=>b.items.flatMap(i=>i.lines.flatMap(l=>l.factIds))));
  return {identity:context.identity,records:context.records.filter(r=>recordIds.has(r.id)),facts:context.facts.filter(f=>factIds.has(f.id))};
}
export async function freezeLegacyApproval(run:Run,context:Context) {
  if (context.hash!==run.context_hash) throw Error("Restore the original context to backfill this approval");
  const db=sql();
  const snapshot=approvalSnapshot(run.draft_json,context);
  await db`UPDATE runs SET approval_snapshot=${db.json(snapshot)}
    WHERE id=${run.id} AND status='approved' AND approval_snapshot IS NULL`;
  return snapshot;
}
export function revisionTemplate(previous:string, regenerated:boolean) {
  return regenerated ? templateVersion : previous;
}
export async function revise(run:Run, draft:Draft, approval?:Context, regeneratedContextHash?:string) {
  const db = sql();
  const snapshot=approval ? approvalSnapshot(draft,approval) : null;
  const rows = await db`UPDATE runs SET context_hash=${regeneratedContextHash ?? run.context_hash},template_version=${revisionTemplate(run.template_version,regeneratedContextHash!==undefined)},layout_id=${draft.selection?.layoutId ?? "classic"},layout_reason=${draft.selection?.rationale ?? ""},fell_back=${draft.fellBack ?? false},draft_json=${db.json(draft)},approval_snapshot=${snapshot?db.json(snapshot):null},status=${approval?"approved":"draft"},
    approved_at=${approval?new Date():null} WHERE id=${run.id} AND context_hash=${run.context_hash} AND template_version=${run.template_version} AND draft_json=${db.json(run.draft_json)} AND status='draft' RETURNING id`;
  if (!rows.length) throw Error("Run changed. Reload before continuing.");
}
