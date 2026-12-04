import {revisionConflict} from "../../../../lib/revision";
import {Readable} from "node:stream";
import {review} from "../../../../lib/review";
import {renderPdf} from "../../../../lib/pdf";
export const runtime="nodejs";
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}) {
  const {run,context,revision,contextChanged}=await review((await params).id);
  if (contextChanged) return new Response("Regenerate against current context first",{status:409});
  const query = new URL(request.url).searchParams;
  const conflict = revisionConflict(query, revision);
  if (conflict) return conflict;
  const download = query.get("download") === "1";
  if (download && run.status!=="approved") return new Response("Approve the draft first",{status:409});
  const draft=run.draft_json;
  const name=[draft.company,draft.role].map(s=>s.replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-|-$/g,"") || "CV").join("-");
  const stream=await renderPdf(context,draft,run.template_version);
  return new Response(Readable.toWeb(stream as Readable) as ReadableStream,{headers:{
    "Content-Type":"application/pdf","Cache-Control":"private, no-store",
    "Content-Disposition":(download?"attachment":"inline")+`; filename="${name}.pdf"`}});
}
