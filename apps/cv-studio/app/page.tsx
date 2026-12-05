import { redirect } from "next/navigation";
import { importPosting } from "../lib/posting";
import { loadContext } from "../lib/context";
import { generate } from "../lib/draft";
import { layoutIssues } from "../lib/pdf";
import { createRun } from "../lib/runs";
import { ImportForm } from "./posting-form";
export const runtime="nodejs";
export const maxDuration=300;
async function importUrl(_previous:{url:string;text:string;error:string},form:FormData) {
  "use server";
  const url=String(form.get("url")??"");
  try {
    const text=await importPosting(url);
    if (text.length>=40) return {url,text,error:""};
  } catch { /* Paste remains available for inaccessible listings. */ }
  return {url,text:"",error:"Could not read this listing. Paste the posting below."};
}
async function submit(form:FormData) {
  "use server";
  const posting=String(form.get("posting")??"").trim();
  if (posting.length<40 || posting.length>30000) throw Error("Use 40–30,000 characters");
  const context=await loadContext(), draft=await generate(context,posting,d=>layoutIssues(context,d));
  redirect("/runs/"+await createRun(posting,String(form.get("url")??""),context.hash,draft));
}
export default function Home() {
  return <main><h1>Tailor a CV</h1><ImportForm importUrl={importUrl} submit={submit}/></main>;
}
