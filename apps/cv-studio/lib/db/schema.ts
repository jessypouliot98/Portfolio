import {sql} from "drizzle-orm";
import {boolean, check, jsonb, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import type {Draft} from "@repo/cv/blocks";
import type {Context} from "../context";

export type ApprovalSnapshot = Pick<Context, "identity" | "records" | "facts">;

/** One generated CV: the job post, the AI's original draft, the owner's edited draft and its approval. */
export const runs = pgTable("runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", {withTimezone: true}).notNull().defaultNow(),
  postingText: text("posting_text").notNull(),
  sourceUrl: text("source_url"),
  /** sha256 of the context.yaml bytes the draft was generated or last regenerated from. */
  contextHash: text("context_hash").notNull(),
  /** The AI's first output for this run. Immutable (enforced by a trigger). */
  generatedJson: jsonb("generated_json").$type<Draft>(),
  /** The current draft, including owner edits. */
  draftJson: jsonb("draft_json").$type<Draft>().notNull(),
  status: text("status", {enum: ["draft", "approved"]}).notNull(),
  approvedAt: timestamp("approved_at", {withTimezone: true}),
  /** Public render inputs frozen at approval so the PDF survives context edits. */
  approvalSnapshot: jsonb("approval_snapshot").$type<ApprovalSnapshot>(),
  templateVersion: text("template_version").notNull(),
  layoutId: text("layout_id", {enum: ["classic", "project-forward"]}).notNull().default("classic"),
  layoutReason: text("layout_reason").notNull().default(""),
  fellBack: boolean("fell_back").notNull().default(false),
}, table => [
  check("runs_status_check", sql`${table.status} IN ('draft', 'approved')`),
  check("runs_approved_at_check", sql`(${table.status} = 'approved') = (${table.approvedAt} IS NOT NULL)`),
  check("runs_layout_id_check", sql`${table.layoutId} IN ('classic', 'project-forward')`),
]);

export type Run = typeof runs.$inferSelect;
