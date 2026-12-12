import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { z } from "zod";
import { registry } from "@repo/cv/blocks";

const id = z.string().regex(/^[a-z0-9][a-z0-9.-]*$/);
const schema = z.strictObject({
  schemaVersion: z.literal(1),
  identity: z.strictObject({name:z.string().min(1), contact:z.string()}),
  voice: z.string(),
  records: z.array(z.strictObject({
    id, kind: z.enum(registry.map(block => block.kind)), label:z.string().min(1),
    company:z.string().optional(), dates:z.string().optional(), link:z.url().optional(),
  })),
  facts: z.array(z.strictObject({id, parent:id, text:z.string().min(1), publishable:z.boolean().default(false)})),
});
export function parseContext(raw: string) {
  const context = schema.parse(parse(raw));
  const ids = new Set(context.records.map(record => record.id));
  if (ids.size !== context.records.length || new Set(context.facts.map(fact => fact.id)).size !== context.facts.length ||
      context.facts.some(fact => !ids.has(fact.parent))) throw Error("Invalid context IDs or references");
  return {...context, facts:context.facts.filter(fact => fact.publishable), hash:createHash("sha256").update(raw).digest("hex")};
}
export type Context = ReturnType<typeof parseContext>;
export async function loadContext() {
  const path = process.env.CV_CONTEXT_PATH;
  if (!path) throw Error("Set CV_CONTEXT_PATH");
  if (!path.startsWith("https://")) return parseContext(await readFile(path,"utf8"));
  const response = await fetch(path,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw Error("Could not load private context");
  return parseContext(await response.text());
}
