import {createHash} from "node:crypto";
import {getRun} from "./runs";
import {loadContext} from "./context";
export async function review(id:string) {
  const [run,context]=await Promise.all([getRun(id),loadContext()]);
  if (context.hash!==run.context_hash) throw Error("Restore the original context version to review this run");
  const revision=createHash("sha256").update(JSON.stringify(run.draft_json)).digest("hex");
  return {run,context,revision};
}
