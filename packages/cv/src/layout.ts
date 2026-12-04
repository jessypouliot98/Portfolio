import {buffer} from "node:stream/consumers";

export async function verifyLayout(stream:NodeJS.ReadableStream, expectedLines:string[]) {
  const {getDocument}=await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task=getDocument({data:new Uint8Array(await buffer(stream)),useSystemFonts:false});
  const pdf=await task.promise;
  try {
    const issues:string[]=[];
    if (pdf.numPages>2) issues.push("Exceeds two pages.");
    let text="";
    for (let i=1;i<=pdf.numPages;i++) {
      const page=await pdf.getPage(i);
      for (const item of (await page.getTextContent()).items) if ("str" in item) {
        text+=item.str;
        const [x,y]=item.transform.slice(4);
        if (x<0 || y<0 || x+item.width>(page.view[2] ?? 0)+1 || y>(page.view[3] ?? 0)) issues.push("Text exceeds page bounds.");
      }
    }
    const normalize=(s:string)=>s.normalize("NFKC").replace(/\s/g,"");
    let remaining=normalize(text);
    for (const line of expectedLines) {
      const needle=normalize(line), offset=remaining.indexOf(needle);
      if (offset<0) {issues.push("Missing or reordered text.");break;}
      remaining=remaining.slice(offset+needle.length);
    }
    return [...new Set(issues)];
  } finally { await task.destroy(); }
}
