"use client";
import { useState, useTransition, type ReactNode } from "react";

const progress = {
  save: "Checking edits and refreshing the preview…",
  layout: "Checking the new layout…",
  regenerate: "Generating a replacement draft and checking the PDF…",
  approve: "Verifying and freezing the saved CV…",
};

export function ReviewForm({
  children,
  update,
  changed,
  warnings,
  layout,
}: {
  children: ReactNode;
  update: (form: FormData) => Promise<string>;
  changed: boolean;
  warnings?: boolean;
  layout?: ReactNode;
}) {
  const [pending, start] = useTransition();
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const button = (event.nativeEvent as SubmitEvent).submitter;
        if (!(button instanceof HTMLButtonElement)) return;
        const action = button.value as keyof typeof progress;
        if (
          action === "regenerate" &&
          !window.confirm(
            "Replace this draft, including saved edits, with a new generation?",
          )
        )
          return;
        const data = new FormData(event.currentTarget, button);
        if (action === "save") {
          const fields = event.currentTarget.querySelectorAll("textarea");
          for (const field of fields) {
            if (!field.value.trim()) {
              setError(
                "Each CV line needs text. Restore the line or enter a replacement.",
              );
              field.focus();
              return;
            }
            field.value = field.value.trim();
            data.set(field.name, field.value);
          }
        }
        setStatus(progress[action]);
        setError("");
        start(async () => {
          try {
            const message = await update(data);
            setError(message);
            setStatus(message ? "" : "Saved.");
            if (!message) setDirty(false);
          } catch {
            setStatus("");
            setError(
              "Connection interrupted. Reload to check the saved revision before retrying.",
            );
          }
        });
      }}
    >
      <fieldset className="review-controls" disabled={pending}>
        {layout && (
          <>
            {layout}
            <button
              name="action"
              value="layout"
              formNoValidate
              disabled={dirty}
            >
              Switch and preview
            </button>
          </>
        )}
        <div
          onInput={(event) => {
            if (event.target instanceof HTMLTextAreaElement) {
              const fields = event.currentTarget.querySelectorAll("textarea");
              setDirty(
                Array.from(fields).some(
                  (field) => field.value !== field.defaultValue,
                ),
              );
              setStatus("");
            }
          }}
        >
          {children}
        </div>
        <div className="actions">
          <div role="status">
            {status || (dirty && "Unsaved edits. Save to refresh the preview.")}
          </div>
          {error && <p role="alert">{error}</p>}
          {!changed && (
            <>
              <button name="action" value="save" disabled={!dirty}>
                Save edits and update preview
              </button>
              {warnings && (
                <label>
                  <input
                    type="checkbox"
                    name="override"
                    required
                    disabled={dirty}
                  />
                  Override layout warnings
                </label>
              )}
              <button name="action" value="approve" disabled={dirty}>
                Approve saved preview
              </button>
            </>
          )}
          <button
            name="action"
            value="regenerate"
            formNoValidate
            disabled={dirty}
          >
            {changed ? "Regenerate against current context" : "Regenerate"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
