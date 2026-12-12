import Link from "next/link";
import "./review.css";
import { layouts, chooseLayout, registry } from "@repo/cv/blocks";
import { EditableItem, fieldName } from "./editable-item";
import { ReviewForm } from "./review-form";
import { revalidatePath } from "next/cache";
import { review } from "../../../lib/review";
import { GeminiUnavailable, generate, validateDraft } from "../../../lib/draft";
import { revise, RevisionConflict } from "../../../lib/runs";
import { layoutIssues } from "../../../lib/pdf";

export const runtime = "nodejs";
export const maxDuration = 300;

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { run, context, revision, contextChanged } = await review(id);
  async function update(form: FormData) {
    "use server";
    try {
      const current = await review(id);
      if (current.revision !== revision || current.run.status !== "draft")
        throw new RevisionConflict();
      const action = form.get("action"),
        edited = structuredClone(current.run.draftJson);
      if (current.contextChanged && action !== "regenerate")
        return "Regenerate against current context first.";
      if (action === "approve") {
        validateDraft(edited, current.context, current.run.postingText);
        if (
          (
            await layoutIssues(
              current.context,
              edited,
              current.run.templateVersion,
            )
          ).length &&
          !form.has("override")
        )
          return "Review and override layout warnings before approval.";
        await revise(current.run, edited, current.context);
      } else if (action === "layout") {
        const layout = layouts.find((l) => l.id === form.get("layoutId"));
        if (!layout || current.run.templateVersion === "1")
          return "Layout unavailable.";
        edited.selection = chooseLayout(
          edited.blocks.map((b) => b.kind),
          layout.id,
          "Selected by owner during review.",
        );
        edited.fellBack = false;
        await revise(current.run, edited);
      } else if (action === "regenerate") {
        const draft = await generate(
          current.context,
          current.run.postingText,
          (d) => layoutIssues(current.context, d),
        );
        await revise(current.run, draft, undefined, current.context.hash);
      } else if (action === "save") {
        edited.blocks.forEach((b, bi) =>
          b.items.forEach((i, ii) =>
            i.lines.forEach((l, li) => {
              l.text = String(form.get(fieldName(bi, ii, li)) ?? "");
            }),
          ),
        );
        const { draft } = validateDraft(
          edited,
          current.context,
          current.run.postingText,
        );
        await revise(current.run, draft);
      } else return "Choose a review action.";
    } catch (error) {
      if (error instanceof RevisionConflict)
        return "This draft changed. Copy any edits and reload before continuing.";
      if (error instanceof GeminiUnavailable) return error.message;
      return "Could not update this CV. Check the context, line lengths and database, then retry.";
    }
    revalidatePath("/runs/" + id);
    return "";
  }
  if (contextChanged)
    return (
      <main className="cv-review">
        <h1>
          {run.draftJson.role} · {run.draftJson.company}
        </h1>
        <p>
          The context changed since this draft was generated. Regenerate to
          review evidence and preview the PDF.
        </p>
        <ReviewForm key={revision} update={update} changed>
          {run.draftJson.blocks.map((block) => (
            <section key={block.kind}>
              <h2>{block.kind}</h2>
              {block.items.flatMap((item) =>
                item.lines.map((line, i) => (
                  <p key={item.recordId + i}>{line.text}</p>
                )),
              )}
            </section>
          ))}
        </ReviewForm>
      </main>
    );
  const { draft, flags } = validateDraft(
    run.draftJson,
    context,
    run.postingText,
  );
  const issues = await layoutIssues(context, draft, run.templateVersion);
  const matched = new Set(
    draft.blocks.flatMap((b) =>
      b.items.flatMap((i) => i.lines.flatMap((l) => l.requirementIds)),
    ),
  );
  const gaps = draft.requirements.filter((r) => !matched.has(r.id));
  const approved = run.status === "approved";
  const sections = draft.blocks.map((b, bi) => (
    <section key={b.kind}>
      <h2>{b.kind}</h2>
      {b.items.map((item, ii) => (
        <EditableItem
          key={ii}
          item={item}
          context={context}
          bi={bi}
          ii={ii}
          readOnly={approved}
          maxLength={
            registry.find((entry) => entry.kind === b.kind)?.limits.characters
          }
          hasBaseline={Boolean(run.generatedJson)}
          original={run.generatedJson?.blocks
            .find((block) => block.kind === b.kind)
            ?.items.find((original) => original.recordId === item.recordId)}
        />
      ))}
    </section>
  ));
  return (
    <main className="cv-review">
      <Link href="/">Tailor another CV</Link>
      <h1>
        {draft.role} · {draft.company}
      </h1>
      {approved ? (
        <p>
          Approved and locked.{" "}
          <a href={`/runs/${id}/pdf?download=1`}>Download approved PDF</a>
        </p>
      ) : (
        <p>
          Review each claim against its evidence. Save edits to refresh the PDF.
          Approval locks the saved version for download.
        </p>
      )}
      <div className="review-grid">
        <iframe
          title="Saved CV preview"
          src={`/runs/${id}/pdf?v=${revision}`}
          width="100%"
          height="600"
        />
        <div>
          <details>
            <summary>Original job posting</summary>
            <p style={{ whiteSpace: "pre-wrap" }}>{run.postingText}</p>
          </details>
          <p>
            {run.layoutId} · {run.layoutReason}
          </p>
          <p role={issues.length ? "alert" : "status"}>
            {issues.join(" ") || "Layout checks passed."}
          </p>
          {flags.length > 0 && (
            <p>
              Check names, numbers and wording against evidence:{" "}
              {flags.join(", ")}
            </p>
          )}
          {gaps.length > 0 && (
            <>
              <h2>Unmatched requirements</h2>
              <ul>
                {gaps.map((r) => (
                  <li key={r.id}>{r.quote}</li>
                ))}
              </ul>
            </>
          )}
          {approved ? (
            sections
          ) : (
            <ReviewForm
              key={revision}
              update={update}
              changed={false}
              warnings={issues.length > 0}
              layout={
                run.templateVersion !== "1" && (
                  <label>
                    Layout{" "}
                    <select name="layoutId" defaultValue={run.layoutId}>
                      {layouts.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.purpose}
                        </option>
                      ))}
                    </select>
                  </label>
                )
              }
            >
              {sections}
            </ReviewForm>
          )}
        </div>
      </div>
    </main>
  );
}
