import {Readable} from "node:stream";
import {review} from "../../../../lib/review";
import {renderPdf} from "../../../../lib/pdf";
export const runtime="nodejs";
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}) {
  const {run,context}=await review((await params).id);
  const download=new URL(request.url).searchParams.get("download")==="1";
  if (download && run.status!=="approved") return new Response("Approve the draft first",{status:409});
  const draft=run.draft_json;
  const name=[draft.company,draft.role].map(s=>s.replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-|-$/g,"") || "CV").join("-");
  const stream=await renderPdf(context,draft);
  return new Response(Readable.toWeb(stream as Readable) as ReadableStream,{headers:{
    "Content-Type":"application/pdf","Cache-Control":"private, no-store",
    "Content-Disposition":(download?"attachment":"inline")+`; filename="${name}.pdf"`}});
}
