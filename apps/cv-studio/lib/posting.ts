import { lookup } from "node:dns/promises";
import { get } from "node:https";
import ipaddr from "ipaddr.js";
import { load } from "cheerio";

export async function importPosting(source:string, resolve:(host:string)=>Promise<{address:string;family:number}[]>=host=>lookup(host,{all:true}), requestHttps=get) {
  const url=new URL(source);
  if (url.protocol!=="https:" || url.username || url.password || url.port) throw Error("Use a public HTTPS URL");
  const host=url.hostname.replace(/^\[|\]$/g,"");
  const addresses=await resolve(host);
  if (!addresses.length || addresses.some(a=>ipaddr.process(a.address).range()!=="unicast")) throw Error("Public hosts only");
  const address=addresses[0];
  const html=await new Promise<string>((resolve,reject)=>{
    const request=requestHttps(url,{agent:false,family:address.family,lookup:(_host,_options,cb)=>cb(null,address.address,address.family),
      signal:AbortSignal.timeout(6000)},response=>{
      if (response.statusCode!==200 || !response.headers["content-type"]?.includes("text/html")) {
        response.destroy(); reject(Error("Paste the posting"));return;
      }
      const chunks:Buffer[]=[];let size=0;
      response.on("data",(chunk:Buffer)=>{
        size+=chunk.length;
        if (size>1024*1024) request.destroy(Error("Posting too large")); else chunks.push(chunk);
      });
      response.on("error",reject);
      response.on("end",()=>resolve(Buffer.concat(chunks).toString("utf8")));
    });
    request.on("error",reject);
  });
  const $=load(html);
  for (const script of $('script[type="application/ld+json"]').toArray()) {
    try {
      const raw=JSON.parse($(script).text());
      const entries=[raw].flat().flatMap(v=>v?.["@graph"] ?? [v]);
      const job=entries.find(v=>v?.["@type"]==="JobPosting" && typeof v.description==="string");
      if (job) return [job.title,load(job.description).text()].filter(Boolean).join("\n").slice(0,30000);
    } catch {continue;}
  }
  $("script,style,nav,footer,header").remove();
  const main=$("main,article").first();
  return (main.length?main:$("body")).text().replace(/\s+/g," ").trim().slice(0,30000);
}
