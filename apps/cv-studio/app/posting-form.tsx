"use client";
import { useActionState } from "react";
type State={url:string;text:string;error:string};
export function ImportForm({importUrl,submit}:{importUrl:(s:State,f:FormData)=>Promise<State>;submit:(f:FormData)=>Promise<void>}) {
  const [state,action,pending]=useActionState(importUrl,{url:"",text:"",error:""});
  return <><form action={action}><label>Optional posting URL <input name="url" type="url" required/></label>
    <button disabled={pending}>Import text</button></form><p role="status">{state.error}</p>
    <form action={submit}><input type="hidden" name="url" value={state.url}/>
    <label>Job posting<textarea key={state.text} name="posting" defaultValue={state.text} required minLength={40} maxLength={30000} rows={16} style={{width:"100%"}}/></label>
    <button>Generate CV</button></form></>;
}
