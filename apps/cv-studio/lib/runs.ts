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
  draft_json:Draft; status:"draft"|"approved"; template_version:string;
}
export async function createRun(posting:string, url:string, hash:string, draft:Draft) {
  const db = sql();
  const [row] = await db<{id:string}[]>`INSERT INTO runs(posting_text,source_url,context_hash,draft_json,status,template_version)
    VALUES (${posting},${url || null},${hash},${db.json(draft)},'draft',${templateVersion}) RETURNING id`;
  return row.id;
}
export async function getRun(id:string) {
  const [run] = await sql()<Run[]>`SELECT * FROM runs WHERE id=${id}`;
  if (!run || run.template_version !== templateVersion) throw Error("Run or template unavailable");
  return run;
}
export async function revise(run:Run, draft:Draft, approve:boolean) {
  const db = sql();
  const rows = await db`UPDATE runs SET draft_json=${db.json(draft)},status=${approve?"approved":"draft"},
    approved_at=${approve?new Date():null} WHERE id=${run.id} AND draft_json=${db.json(run.draft_json)} AND status='draft' RETURNING id`;
  if (!rows.length) throw Error("Run changed. Reload before continuing.");
}
