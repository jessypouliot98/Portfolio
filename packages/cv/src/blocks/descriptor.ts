import { z } from "zod";

export function defineBlock<const Kind extends string>(kind: Kind, guidance: string, items: number, lines: number, characters: number) {
  const claim = z.strictObject({
    text: z.string().trim().min(1).max(characters),
    factIds: z.array(z.string()).min(1).max(6),
    requirementIds: z.array(z.string()).max(12),
  });
  const schema = z.strictObject({
    kind: z.literal(kind),
    items: z.array(z.strictObject({
      recordId: z.string(),
      lines: z.array(claim).min(1).max(lines),
    })).min(1).max(items),
  });
  return { kind, guidance, items, lines, characters, schema };
}
