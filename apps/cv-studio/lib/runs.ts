import {and, eq, isNull, sql} from "drizzle-orm";
import type {Context} from "./context";
import type {Draft} from "@repo/cv/blocks";
import {templateVersion} from "@repo/cv/blocks";
import {db} from "./db/client";
import {runs, type ApprovalSnapshot, type Run} from "./db/schema";

export type {Run};
export class RevisionConflict extends Error {}

const layoutColumns = (draft: Draft) => ({
  layoutId: draft.selection?.layoutId ?? "classic",
  layoutReason: draft.selection?.rationale ?? "",
  fellBack: draft.fellBack ?? false,
});

export async function createRun(posting: string, url: string, hash: string, draft: Draft) {
  const [row] = await db().insert(runs).values({
    postingText: posting,
    sourceUrl: url || null,
    contextHash: hash,
    draftJson: draft,
    generatedJson: draft,
    status: "draft",
    templateVersion,
    ...layoutColumns(draft),
  }).returning({id: runs.id});
  return row.id;
}

export async function getRun(id: string) {
  const run = await db().query.runs.findFirst({where: eq(runs.id, id)});
  if (!run) throw Error("Run or template unavailable");
  return run;
}

export function approvalSnapshot(draft: Draft, context: Context): ApprovalSnapshot {
  const recordIds = new Set(draft.blocks.flatMap(b => b.items.map(i => i.recordId)));
  const factIds = new Set(draft.blocks.flatMap(b => b.items.flatMap(i => i.lines.flatMap(l => l.factIds))));
  return {
    identity: context.identity,
    records: context.records.filter(r => recordIds.has(r.id)),
    facts: context.facts.filter(f => factIds.has(f.id)),
  };
}

export async function freezeLegacyApproval(run: Run, context: Context) {
  if (context.hash !== run.contextHash) throw Error("Restore the original context to backfill this approval");
  const snapshot = approvalSnapshot(run.draftJson, context);
  await db().update(runs).set({approvalSnapshot: snapshot})
    .where(and(eq(runs.id, run.id), eq(runs.status, "approved"), isNull(runs.approvalSnapshot)));
  return snapshot;
}

export function revisionTemplate(previous: string, regenerated: boolean) {
  return regenerated ? templateVersion : previous;
}

/**
 * Saves an edit, regeneration or approval. Compare-and-set on the row as the caller saw it,
 * so a stale tab can't overwrite newer work or approve content it didn't review.
 */
export async function revise(run: Run, draft: Draft, approval?: Context, regeneratedContextHash?: string) {
  const rows = await db().update(runs).set({
    contextHash: regeneratedContextHash ?? run.contextHash,
    templateVersion: revisionTemplate(run.templateVersion, regeneratedContextHash !== undefined),
    ...layoutColumns(draft),
    draftJson: draft,
    approvalSnapshot: approval ? approvalSnapshot(draft, approval) : null,
    status: approval ? "approved" : "draft",
    approvedAt: approval ? new Date() : null,
  }).where(and(
    eq(runs.id, run.id),
    eq(runs.contextHash, run.contextHash),
    eq(runs.templateVersion, run.templateVersion),
    eq(runs.draftJson, sql`${JSON.stringify(run.draftJson)}::jsonb`),
    eq(runs.status, "draft"),
  )).returning({id: runs.id});
  if (!rows.length) throw new RevisionConflict();
}
