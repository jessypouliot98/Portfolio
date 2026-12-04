import {createHash} from "node:crypto";
import {getRun,freezeLegacyApproval} from "./runs";
import {loadContext} from "./context";
export async function review(id:string) {
  const run=await getRun(id);
  if (run.status==="approved" && !run.approval_snapshot) run.approval_snapshot=await freezeLegacyApproval(run,await loadContext());
  const context=run.status==="approved" && run.approval_snapshot
    ? {...run.approval_snapshot,schemaVersion:1 as const,voice:"",hash:run.context_hash}
    : await loadContext();
  if (context.hash!==run.context_hash) throw Error("Restore the original context version to review this run");
  const revision=createHash("sha256").update(JSON.stringify(run.draft_json)).digest("hex");
  return {run,context,revision};
}
