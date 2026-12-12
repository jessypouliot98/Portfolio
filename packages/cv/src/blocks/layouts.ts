import {z} from "zod";

const main=["summary","experience","projects"];
const aside=["strengths","skills","education","languages","interests"];
function defineLayout<const Id extends string>(id:Id,purpose:string,whenToUse:string,isDefault:boolean,slots:{id:string;allowed:string[];capacity:number}[]) {
  return {id,purpose,whenToUse,isDefault,slots};
}
export const layouts=[
  defineLayout("classic","Two-column CV","Experience is the main evidence.",true,[
    {id:"main",allowed:main,capacity:3},{id:"aside",allowed:aside,capacity:5}]),
  defineLayout("project-forward","Single-column project portfolio","Projects best demonstrate the requested work.",false,[
    {id:"lead",allowed:["projects"],capacity:1},{id:"body",allowed:[...main.filter(k=>k!=="projects"),...aside],capacity:7}])
] as const;
export const selectionSchema=z.strictObject({
  layoutId:z.enum(layouts.map(l=>l.id)),rationale:z.string().trim().min(1).max(400),
  placement:z.array(z.strictObject({block:z.string(),slot:z.enum(layouts.flatMap(l=>l.slots.map(s=>s.id)))})).max(8)
});
export type Selection=z.infer<typeof selectionSchema>;
export function chooseLayout(kinds:string[],layoutId:string,rationale:string):Selection {
  const layout=layouts.find(l=>l.id===layoutId) ?? layouts[0];
  return {layoutId:layout.id,rationale,placement:kinds.map(block=>({block,slot:layout.slots.find(s=>s.allowed.includes(block))?.id ?? ""}))};
}
export function validSelection(input:unknown,kinds:string[]) {
  const parsed=selectionSchema.safeParse(input);
  if (!parsed.success) return false;
  const {layoutId,placement}=parsed.data;
  const layout=layouts.find(l=>l.id===layoutId);
  return layout && placement.length===kinds.length && kinds.every(kind=>placement.filter(p=>p.block===kind).length===1)
    && layout.slots.every(slot=>placement.filter(p=>p.slot===slot.id).length<=slot.capacity)
    && placement.every(p=>layout.slots.some(s=>s.id===p.slot && s.allowed.includes(p.block)));
}
