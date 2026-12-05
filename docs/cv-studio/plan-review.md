# CV plan review

## Verdict
The repo facts are accurate. The architecture is too heavy for a private tool with one user. Keep the content-safety design: fact IDs, evidence review, and owner approval. Drop the infrastructure that comes from multi-tenant SaaS (Inngest, outbox, Postgres-stored PDFs, OAuth allowlist, ATS allowlist and SSRF hardening in v1). Generation takes about 30-90 s, so it fits in one request or a simple background function.

## Claims checked against the code
- Root package.json: npm workspaces (apps/*, packages/*) and Turbo. Correct.
- apps/website/src/app/[lang]/pdf/[version]/cv/route.tsx: allows only `en` (other languages get a 404), imports the static `en` from packages/cv/src/translations/en.ts, gets the filename from translateVersion(t,"fileName",version), calls registerFonts(), streams CvPageB with ReactPDF.renderToStream, and `download=1` sets an attachment disposition. Correct. Small issue: without download=1 it sends an empty Content-Disposition header.
- The route does not read from the CMS. Correct.
- Contentful: apps/website/src/utils/cms/server.ts (Delivery client, CONTENTFUL_SPACE_ID/ACCESS_TOKEN) and packages/api/src/contentful/{project,technology,social,skill-circle}. All read-only. Correct.
- CvPageB renders only the header (title/subtitle) and contact links. Correct.
- CvPageA is two LETTER pages: page 1 has experience, strengths, education and technologies; page 2 has portfolio and languages. Correct.
- The parts import `CvTranslation`, but translations/types.ts exports only `Translation`. The parts also use fields that don't exist there, e.g. `t.experience.job`, `job.stackType` (the type has `experience.items`, no stackType, no portfolio). Correct, and it is worse than the plan says: CvPageA and the parts do not type-check today. They are dead code. Treat this as a rewrite of the parts, not a reconciliation.
- Components listed (ExperienceCard, PortfolioCard, StrengthCard, EducationCard, BulletList, Section, SectionTitle) exist. Also ContactInfo, LanguageCard and ListItem. Correct.
- registerFonts.ts fetches Roboto over plain `http://fonts.gstatic.com` and emoji from cdnjs at render time. Correct. The plan's point about bundling fonts locally is valid.
- Vercel: commit ab12092 "Vercel fix pdf fonts (#14)" exists. Correct, but it is only indirect evidence.
- Commits aff440b, eef9be4 and d573dbc exist. Correct. Also, HEAD 9aca802 "wip" touches the route, CvPageA and the cv package.json.

Claims missing from the plan or understated:
- @repo/cv has no build step or `exports` map. Consumers deep-import `@repo/cv/src/...`. Adding a "public import surface" is easy (an `exports` field), but it is new work.
- @react-pdf/renderer runs fine in Node serverless (no Chromium needed). That is the plan's biggest advantage and it should say so. You don't need a separate "Node worker". A Next.js route handler on the Node runtime can render.

No claims were found to be outright false.

## Architecture: over-engineering
- Inngest + outbox table + sweeper + compare-and-set + idempotent event keys: not justified. There is one user, about 50 runs a month, and no concurrency. An LLM call plus a react-pdf render finishes well inside Vercel's function limit (60-300 s with Fluid compute). Options: (a) one synchronous server action that streams progress, or (b) `waitUntil`/`after()` plus a status row. Add Inngest only if runs regularly time out.
- Postgres holding PDF bytes: not needed. PDFs can be regenerated from the stored approved draft JSON and the template version, so they don't need to be stored at all. Store drafts in one small DB (Vercel Postgres/Neon, Turso/SQLite, or even Vercel Blob JSON). S3 isn't needed for v1.
- Contentful Management API: the plan rejects it for drafts and job state, and that is the right call. One reasonable exception: keep the master context file in Contentful only if the user wants to edit it in a UI. A YAML/JSON file in a private repo or blob is simpler and can be versioned with git.
- Five tables plus immutable hashed context versions: reduce to `runs(id, created_at, posting_text, source_url, context_hash, draft_json, status, approved_at)`.
- OAuth with a provider-ID allowlist: acceptable, but a single-password middleware or Vercel Deployment Protection (password/SSO) is enough for one user.
- The separate app apps/cv-studio is fine. Alternatively, use a protected route group inside apps/website. A separate app isolates secrets, which is a reasonable reason to keep it.
- Multi-step pipeline (extract requirements, then match, then compose, then validate, then repair): too much for an MVP. One structured-output call that returns both requirements and a draft with factIds, followed by deterministic validation, works well enough.

## Gaps
- Hallucination guardrails: the fact-ID citations, the copy-canonical-fields rule, and the "no new numbers" check are good. Gaps: the plan gives no concrete method for "reject changed scope / leadership". Use simple deterministic checks (numbers and proper nouns that aren't in the cited facts get flagged), and rely on human review for everything else. Don't promise automated entailment checking.
- Scraping: many ATS pages (Workday, LinkedIn) block bots or render with JavaScript, and LinkedIn's ToS forbid scraping. Pasting text is the reliable default. URL fetch should be best-effort: JSON-LD JobPosting, otherwise readability, otherwise paste. For one user fetching single pages they have open anyway, legal risk is low. A full SSRF defence is overkill, but a basic block on private IPs is cheap.
- Prompt injection from the job posting: mentioned. The output is schema-bound and has no tools, so the risk is low.
- Cost: the formula in the plan is fine. Real numbers with Claude Sonnet-class pricing ($3 per million input, $15 per million output): about $0.07 per run, so about $3.5 a month at 50 runs. Set a hard spend cap at the provider level.
- Secrets: the LLM API key and the DB URL go in the separate Vercel project. Don't put Contentful management tokens there.
- PDF in serverless: Node runtime only (not Edge). Bundle the TTF files instead of fetching gstatic over HTTP. Keep or drop the emoji source deliberately. Set `serverExternalPackages` if bundling causes problems. Check that the content fits two pages, since react-pdf wraps content but won't enforce a page count.
- Context-file privacy: you are sending personal history to the model vendor. Confirm that vendor's retention policy (the plan says this).
- Missing from the plan: a cover-letter or "personality" summary option, and a way to save edited results back as new facts in the context file.

## Recommended changes
1. Fix packages/cv first. Define a `CvDocument` data type (header, summary, roles[], strengths[], projects[], skills[], education[], languages[], interests[]). Rewrite the parts to take explicit props rather than `t`. Build a `CvTemplate` from CvPageA's layout. Convert the existing `en.ts` to a CvDocument so the public route keeps working. Add an `exports` map and local fonts.
2. Replace Inngest, the outbox and the artifacts table with one route or server action plus one `runs` table, and render PDFs on demand.
3. Use paste-first input, with best-effort URL fetch in a later phase.
4. Use a single structured LLM call, deterministic validation, an editable review form, and then render.
5. Use simple auth (Vercel protection or a password middleware).

## Corrected MVP (about 1-2 weekends)
1. Refactor packages/cv: CvDocument type, prop-driven parts, a two-page template, bundled fonts. Verify the existing /en/pdf/[version]/cv still renders.
2. Keep `context.yaml` (facts with ids, roles, projects, strengths, interests, voice) in a private location and validate it with zod.
3. Create apps/cv-studio (Next.js, Node runtime, password-protected). Add a form where the user pastes the posting, plus an optional URL with best-effort JSON-LD/readability extraction.
4. Make one Claude structured-output call that returns requirements plus a draft citing factIds. Validate it with zod, check that factIds exist, copy canonical dates/companies from records, and flag new numbers or names.
5. Show a review screen with each bullet next to its cited facts and the unmatched requirements. The user edits there.
6. On approval, save the draft JSON to a `runs` row and render the PDF on request with `renderToStream`. The filename uses company plus role.
7. Later, only when needed: background jobs, PDF storage, wider URL coverage, cost dashboards.
