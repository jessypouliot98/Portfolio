import { redirect } from "next/navigation";
import {
  importPosting,
  LinkedInUnavailable,
  postingSource,
} from "../lib/posting";
import { loadContext } from "../lib/context";
import { generate, GeminiUnavailable } from "../lib/draft";
import { layoutIssues } from "../lib/pdf";
import { createRun } from "../lib/runs";
import { ImportForm } from "./posting-form";

export const runtime = "nodejs";
export const maxDuration = 300;

async function importUrl(url: string) {
  "use server";
  try {
    const text = await importPosting(url);
    if (text.length >= 40) return { text, error: "" };
  } catch (error) {
    if (error instanceof LinkedInUnavailable)
      return { text: "", error: error.message };
    // Keep the editable text available even when the host refuses access.
  }
  return {
    text: "",
    error: "Could not read this public HTTPS listing. Paste the posting below.",
  };
}

async function submit(_previous: string, form: FormData) {
  "use server";
  const posting = String(form.get("posting") ?? "").trim();
  if (posting.length < 40 || posting.length > 30000)
    return "Use 40–30,000 characters.";
  const context = await loadContext().catch(() => null);
  if (!context)
    return "Check the private context file and CV_CONTEXT_PATH, then try again.";
  let id: string;
  try {
    const draft = await generate(context, posting, (d) =>
      layoutIssues(context, d),
    );
    id = await createRun(
      posting,
      postingSource(String(form.get("url") ?? "")),
      context.hash,
      draft,
    );
  } catch (error) {
    if (error instanceof GeminiUnavailable) return error.message;
    return "Could not validate or save the CV. Check the posting and database, then try again.";
  }
  redirect("/runs/" + id);
}

export default function Home() {
  return (
    <main style={{ maxWidth: "46rem", margin: "auto" }}>
      <h1>Tailor a CV</h1>
      <p>
        Import a public listing or paste the job text. Review it before sending
        it to Gemini with your publishable evidence.
      </p>
      <ImportForm importUrl={importUrl} submit={submit} />
    </main>
  );
}
