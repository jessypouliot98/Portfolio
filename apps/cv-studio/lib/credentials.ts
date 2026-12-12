import {createHash,timingSafeEqual} from "node:crypto";

export function authenticated(header:string|null,password:string|undefined) {
  if (!password || !header?.startsWith("Basic ")) return false;
  const expected=Buffer.from("owner:"+password,"utf8").toString("base64");
  const digest=(value:string)=>createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(expected),digest(header.slice(6)));
}
