"use client";
import { useActionState, useState } from "react";

type Props = {
  importUrl: (url: string) => Promise<{ text: string; error: string }>;
  submit: (previous: string, form: FormData) => Promise<string>;
};

export function ImportForm({ importUrl, submit }: Props) {
  const [url, setUrl] = useState("");
  const [posting, setPosting] = useState("");
  const [source, setSource] = useState("");
  const [message, importAction, importing] = useActionState(async () => {
    const result = await importUrl(url.trim());
    if (result.error) {
      if (!posting.trim()) setSource(url.trim());
      return result.error;
    }
    setSource(url.trim());
    setPosting(result.text);
    if (result.text.length === 30000)
      return "Imported the first 30,000 characters. Check for missing requirements.";
    return "Imported. Check the title, company and description below.";
  }, "");
  const [error, generateAction, generating] = useActionState(submit, "");
  const busy = importing || generating;
  return (
    <>
      <form action={importAction}>
        <label>
          Posting URL (optional)
          <input
            type="url"
            required
            placeholder="https://"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={busy}
          />
        </label>
        <button disabled={busy}>
          {importing
            ? "Importing…"
            : posting
              ? "Replace text from URL"
              : "Import text"}
        </button>
      </form>
      <p role="status">{importing ? "Reading the public listing…" : message}</p>
      <form action={generateAction}>
        <input type="hidden" name="url" value={source} />
        <label>
          Job posting
          <textarea
            name="posting"
            required
            minLength={40}
            maxLength={30000}
            rows={16}
            value={posting}
            readOnly={busy}
            onChange={(e) => {
              setPosting(e.target.value);
              if (!e.target.value.trim()) setSource("");
            }}
          />
        </label>
        <small>
          {posting.trim().length.toLocaleString("en-US")} / 30,000 characters ·
          Minimum 40
        </small>
        <p role="status">
          {generating
            ? "Writing the draft and checking the PDF layout. This can take a few minutes."
            : error}
        </p>
        <button disabled={busy || posting.trim().length < 40}>
          {generating ? "Generating…" : "Generate CV for review"}
        </button>
      </form>
    </>
  );
}
