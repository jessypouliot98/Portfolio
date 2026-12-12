import type {CvDocument} from "@repo/cv";
import type {Draft} from "@repo/cv/blocks";
import type {Context} from "./context";

export function studioDocument(context:Pick<Context,"identity"|"records">,draft:Draft):CvDocument {
  const section = <T,>(title:string):{title:string;items:T[]} => ({title,items:[]});
  const doc:CvDocument={
    title:context.identity.name,subtitle:draft.role,presentation:"",
    contact:[{method:"Contact",label:context.identity.contact,href:""}],
    experience:section("Experience"),portfolio:section("Projects"),education:section("Education"),
    strengths:section("Strengths"),technologies:section("Skills"),languages:section("Languages"),interests:[]
  };
  for (const block of draft.blocks) for (const item of block.items) {
    const r=context.records.find(record=>record.id===item.recordId);
    if (!r) throw Error("Unknown record");
    const lines=item.lines.map(line=>line.text);
    const metadata=[r.company,r.dates,r.link].filter((s):s is string=>Boolean(s));
    const details=[...metadata,...lines];
    const bullets=(texts:string[])=>texts.map(text=>({text}));
    switch(block.kind) {
      case "experience": doc.experience.items.push({title:r.label,company:r.company ?? "",location:"",from:r.dates ?? "",to:"",stackType:"",stack:[],content:bullets([...(r.link?[r.link]:[]),...lines])}); break;
      case "projects": doc.portfolio.items.push({title:r.label,stackType:"",stack:[],content:bullets(details)}); break;
      case "education": doc.education.items.push({certification:r.label,school:r.company ?? "",completedOn:r.dates ?? "",content:bullets([...(r.link?[r.link]:[]),...lines])}); break;
      case "strengths": doc.strengths.items.push({title:r.label,description:details.join(" ")}); break;
      case "languages": doc.languages.items.push({language:r.label,capacity:details.join(" ")}); break;
      case "skills": doc.technologies.items.push([r.label,...details].join(" ")); break;
      case "interests": doc.interests.push([r.label,...details].join(" ")); break;
      case "summary": doc.presentation+=[r.label,...details].join(" ")+"\n"; break;
    }
  }
  return doc;
}
