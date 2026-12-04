CREATE TABLE "runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"posting_text" text NOT NULL,
	"source_url" text,
	"context_hash" text NOT NULL,
	"generated_json" jsonb,
	"draft_json" jsonb NOT NULL,
	"status" text NOT NULL,
	"approved_at" timestamp with time zone,
	"approval_snapshot" jsonb,
	"template_version" text NOT NULL,
	"layout_id" text DEFAULT 'classic' NOT NULL,
	"layout_reason" text DEFAULT '' NOT NULL,
	"fell_back" boolean DEFAULT false NOT NULL,
	CONSTRAINT "runs_status_check" CHECK ("runs"."status" IN ('draft', 'approved')),
	CONSTRAINT "runs_approved_at_check" CHECK (("runs"."status" = 'approved') = ("runs"."approved_at" IS NOT NULL)),
	CONSTRAINT "runs_layout_id_check" CHECK ("runs"."layout_id" IN ('classic', 'project-forward'))
);
