import type {Draft} from "@repo/cv/blocks";
import type {Context} from "../../../lib/context";

type Item=Draft["blocks"][number]["items"][number];
export function fieldName(block:number,item:number,line:number) {
  return [block,item,line].join("-");
}
export function EditableItem({item,original,hasBaseline,context,bi,ii,readOnly}:{
  item:Item;original:Item|undefined;hasBaseline:boolean;context:Context;bi:number;ii:number;readOnly:boolean;
}) {
  return <fieldset><legend>{context.records.find(r=>r.id===item.recordId)?.label}</legend>
    {item.lines.map((l,li)=><div key={li}><textarea aria-label="CV line" name={fieldName(bi,ii,li)} defaultValue={l.text} readOnly={readOnly} style={{width:"100%"}}/>
    {hasBaseline && original?.lines[li]?.text!==l.text && <small>Edited since generation</small>}
    {l.factIds.map(fid=><p key={fid}><strong>{fid}</strong> {context.facts.find(f=>f.id===fid)?.text}</p>)}</div>)}</fieldset>;
}
