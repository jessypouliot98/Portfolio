import {buffer} from "node:stream/consumers";

export async function verifyLayout(stream:NodeJS.ReadableStream, expectedLines:(string | {samePage:string[]})[]) {
  const {getDocument}=await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task=getDocument({data:new Uint8Array(await buffer(stream)),useSystemFonts:false});
  const pdf=await task.promise;
  try {
    const issues:string[]=[];
    if (pdf.numPages>2) issues.push("Exceeds two pages.");
    const pages:string[]=[];
    for (let i=1;i<=pdf.numPages;i++) {
      let text="";
      const page=await pdf.getPage(i);
      for (const item of (await page.getTextContent()).items) if ("str" in item) {
        text+=item.str;
        const [x,y]=item.transform.slice(4);
        if (x<0 || y<0 || x+item.width>(page.view[2] ?? 0)+1 || y+item.height>(page.view[3] ?? 0)) issues.push("Text exceeds page bounds.");
      }
      pages.push(text);
    }
    const normalize=(s:string)=>s.normalize("NFKC").replace(/\s/g,"");
    const contents=pages.map(normalize);
    let pageIndex=0;
    let cursor=0;
    for (const entry of expectedLines) {
      const lines=typeof entry==="string" ? [entry] : entry.samePage;
      let firstPage:number | undefined;
      for (const line of lines) {
        const needle=normalize(line);
        while (pageIndex<contents.length) {
          const offset=contents[pageIndex]?.indexOf(needle,cursor) ?? -1;
          if (offset>=0) {
            cursor=offset+needle.length;
            break;
          }
          pageIndex++;
          cursor=0;
        }
        if (pageIndex===contents.length) {
          issues.push("Missing or reordered text.");
          break;
        }
        firstPage ??= pageIndex;
        if (pageIndex!==firstPage) issues.push("Heading and first item span pages.");
      }
    }
    return [...new Set(issues)];
  } finally { await task.destroy(); }
}
