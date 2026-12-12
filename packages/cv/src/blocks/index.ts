import {selectionSchema} from "./layouts";
export * from "./layouts";
import { z } from "zod";
import { summary } from "./summary";
import { experience } from "./experience";
import { strengths } from "./strengths";
import { projects } from "./projects";
import { skills } from "./skills";
import { education } from "./education";
import { languages } from "./languages";
import { interests } from "./interests";

export const registry = [summary, experience, strengths, projects, skills, education, languages, interests] as const;
export const templateVersion = "3";
const [first, second, ...rest] = registry;
const block = z.discriminatedUnion("kind", [first.schema, second.schema, ...rest.map(entry => entry.schema)]);
export const draftSchema = z.strictObject({
  selection:selectionSchema.optional(),
  fellBack:z.boolean().optional(),
  company: z.string().min(1).max(100),
  role: z.string().min(1).max(100),
  requirements: z.array(z.strictObject({ id: z.string(), quote: z.string().min(1).max(400) })).max(30),
  blocks: z.array(block).min(1).max(registry.length),
});
export type Draft = z.infer<typeof draftSchema>;
export const blockInstructions = registry.map(entry => JSON.stringify(entry, (key,value) => key === "schema" ? undefined : value)).join("\n");
