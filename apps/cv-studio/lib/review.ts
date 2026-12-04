import {createHash} from "node:crypto";
import {getRun,freezeLegacyApproval} from "./runs";
import {loadContext} from "./context";
export async function review(id:string) {
  const run=await getRun(id);
  if (run.status==="approved" && !run.approvalSnapshot) run.approvalSnapshot=await freezeLegacyApproval(run,await loadContext());
  const context=run.status==="approved" && run.approvalSnapshot
    ? {...run.approvalSnapshot,schemaVersion:1 as const,voice:"",hash:run.contextHash}
    : await loadContext();
  const contextChanged=context.hash!==run.contextHash;
  const revision=createHash("sha256").update(JSON.stringify([run.draftJson,run.templateVersion,run.contextHash,context.hash])).digest("hex");
  return {run,context,revision,contextChanged};
}
