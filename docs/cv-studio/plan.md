# Private job-specific CV builder

This is the original design proposal. See [decisions](decisions.md) for the implemented single-owner Studio and [self-hosting](self-hosting.md) for the Docker deployment and review workflow. The current app runs generation in a server action, stores one run in Postgres and streams PDFs on demand.

## Starting point

The root package.json defines npm workspaces for apps/* and packages/* and runs Turbo. Keep the Next.js portfolio in apps/website. Add apps/cv-studio as a second Next.js app with a separate Vercel project, identity settings and secrets. Vercel is evidenced by the deployment history (ab12092, PDF fonts). Production settings need confirmation in the hosting account.

History includes aff440b (“A b resume”), eef9be4 (“react CV”) and d573dbc (“cv filename”). The working tree's apps/website/src/app/[lang]/pdf/[version]/cv/route.tsx accepts English, imports static packages/cv/src/translations/en.ts, selects the filename by version, registers fonts and streams CvPageB through @react-pdf/renderer. The download=1 query selects attachment disposition. The route does not load CV data from the CMS. apps/website/src/utils/cms/server.ts and packages/api/src/contentful hold the existing Contentful integration and read queries for projects, technologies, social links and skill circles.

The active packages/cv/src/pages/CvPageB/CvPageB.tsx currently renders a header and contact links. CvPageA composes two Letter pages with experience, strengths, education, technologies, portfolio and languages. Its parts reference CvTranslation and portfolio fields absent from the current translations/types.ts Translation contract. Budget for reconciling these shapes before using layout A.

## Architecture

    Owner → private Studio → SQL (context version, job submission)
                                 ↓ durable dispatch
                            Inngest worker
                                 ↓
                  posting text → requirements → supported draft
                                 ↓
    Owner ← evidence review ← SQL revision
      ↓ approve revision
    Node worker → @repo/cv → PDF bytes in SQL → authenticated download

Expose a small public import surface in the existing packages/cv workspace for a validated document model, document component and Node renderer. Reuse packages/cv/src/components/{ExperienceCard,PortfolioCard,StrengthCard,EducationCard,BulletList,Section,SectionTitle}. Adapt parts under packages/cv/src/parts to receive explicit section data. Keep translation labels and version resolution in a portfolio adapter. Studio supplies a second adapter. Neither app needs to import the other's routes. Keep fonts, typography and section ordering under template control. Reuse packages/ui only for compatible browser controls.

## Authoring and extraction

Upload a private YAML file. Validate schemaVersion, unique IDs and references, then store an immutable version with a byte hash. Include identity/contact, employment dates and roles, project records, education, languages, skills, strengths, interests and voice preferences. Each independently usable assertion gets a stable ID, parent record, author-written text and disclosure flag. A minimal illustrative fragment follows.

    facts:
      - id: project-a.mentoring
        parent: project-a
        text: Paired with a new contributor to document the setup process.
        publishable: true
    voice:
      tone: conversational
      avoid: [superlatives]

Treat sensitive notes as excluded by default. Send only publishable facts to the writing model. Preserve contact data locally for final assembly.

Accept a URL or pasted text. Start with public HTTPS ATS hosts on a maintained allowlist. Fetch server-side with a timeout, size limit, content-type check and validated public destination on every redirect and connection. Prefer JobPosting JSON-LD, then extract readable HTML. Preserve source URL, timestamp and normalized text. For unsupported hosts, sign-in, robots restrictions, JavaScript shells, expired ads or ambiguous listings, show the text box with the URL retained. Confirm extracted text before generation. Treat all posting content as untrusted data with no tool privileges.

## Generation and review

1. Extract required and preferred qualifications into records with ID, normalized wording and a verbatim span verified against the saved posting. Allow owner corrections.
2. Match requirements to candidate fact IDs. Mark unsupported requirements as gaps in the review screen. For a personal corpus a single bounded pass should suffice. Prefer specific evidence over keyword repetition.
3. Compose a short value statement, experience bullets, strengths and optional project or interest lines from selected facts. Use voice preferences for tone. Keep a clear distinction between hobby work and paid experience.
4. Request strict structured output. The following is the proposed logical contract. Claim is a plain-text sentence with one or more factIds and zero or more requirementIds.

    DraftV1 {
      schemaVersion: 1,
      summary: Claim[],
      roles: { roleId, bullets: Claim[] }[],
      strengths: { strengthId, description: Claim }[],
      projects: { projectId, bullets: Claim[] }[],
      interests: Claim[],
      skillIds: string[],
      unmatchedRequirementIds: string[]
    }

Validate at runtime using a closed schema, bounded lengths/counts, unique section IDs, membership in the pinned context and role/project ownership. Copy employer names, dates, credentials, skill labels and links from canonical records. Reject new numbers, changed scope or unsubstantiated leadership claims. References alone cannot establish entailment. Display each sentence with its actual evidence and highlight disputed wording. Fall back to verbatim facts after one failed repair. Require owner approval of the exact edited revision. The approval screen shows gaps privately. Only approved public sections enter the PDF.

## Jobs, storage and access

Use managed Postgres as the sole durable application store for the personal MVP. Transactions can bind an approved revision, PDF bytes and its checksum. Small PDFs fit this workload and simplify authorization, backup and deletion. Monitor bytes and backup growth. S3 alone offers inexpensive object storage but needs additional coordination for job state, revisions and history queries. If artifacts dominate storage, move immutable PDFs to a private bucket, retain keys and checksums in SQL and issue expiring download URLs after ownership checks. [AWS download guidance](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)

Contentful Management API would offer editorial tooling and reuse the existing vendor. It introduces write credentials, content-model migrations, CMS version conflicts and a separate publication lifecycle for private drafts. Reserve it for an explicitly requested export of approved public content.

Suggested tables are context_versions(owner, hash, source, parsed), jobs(owner, submission_key, context_version, posting_snapshot, status, error, timestamps), revisions(job, parent, requirements, draft, model, prompt_version, template_version, approved_at), artifacts(revision, bytes, filename, checksum) and outbox(event_id, job, revision, dispatched_at). Use foreign keys, unique owner/submission keys and a unique artifact per approved revision/template. Pin revisions on regeneration and use compare-and-set on approval.

Commit job and outbox event together. Dispatch immediately and sweep unsent events periodically. Use a signed Inngest handler in the Node deployment. Run fetching, extraction, drafting, validation and rendering as individually retryable steps. Pass opaque IDs in runner events and step results. Persist substantive outputs in SQL. Retry transient errors with backoff and capped attempts, surface permanent failures and resume from the last valid step. Duplicate deliveries use stable event and output keys. This avoids operating a persistent queue worker while keeping HTTP requests short. [Inngest durable steps](https://www.inngest.com/docs/durable-execution/primitives)

Use OAuth sign-in allowlisted to one stable provider account ID. Check session and ownership for every read, mutation, preview and download. Use private cache headers, server-only credentials and redacted logs. Offer deletion of jobs, revisions and artifacts together and define retention for backups and provider processing.

## PDF and owner workflow

Sign in → upload or choose context version → submit ad → confirm extracted/pasted text → queue → review evidence and gaps → edit or regenerate → preview → approve and save → download from history. Poll status with backoff. Use the same revision and renderer for preview and final output. Bundle licensed fonts locally to replace the network dependencies in packages/cv/src/utils/registerFonts.ts for the new renderer. Use predictable wrapping, bounded sections and explicit page breaks. Inspect extracted PDF text and rendered pages for omitted sections, clipping, reading order, links and font substitution. Use a sanitized employer/role filename.

## Delivery and cost

1. Establish fixtures from existing English and React variants. Verify the public route's filenames, headers and rendered contents before adapting shared primitives. Render a complete sample Studio document including a long role and a side project.
2. Deliver the private vertical slice with pasted text, context upload, durable generation, evidence review, approval, SQL persistence and download. Accept when a deliberately unsupported requirement stays a gap and duplicate events yield one artifact.
3. Add URL ingestion and fallback. Exercise blocked, redirected and empty postings. Test session expiry, interrupted generation, stale approvals and cross-account access in staging. Verify a downloaded production-build PDF against its saved revision.
4. Measure actual usage before expanding to new ATS hosts, locales or S3. Track tokens by stage, jobs, retries, storage and render duration. For an illustrative 50 runs/month at 12k input and 2k output tokens across stages per run, model cost is 0.6 times the input price per million plus 0.1 times the output price per million, excluding retries. Add hosting, database, runner minimums, backup and transfer charges. Cap tokens, concurrent runs and monthly spend. Fifty 250 KB PDFs add about 12.5 MB before backups.

## Decisions to confirm

Initial assumptions are one owner, English, US Letter, two pages and manual approval. Confirm preferred CV layout, desired ATS hosts, model vendor/data retention, which interests may appear in applications, monthly budget and how long to keep job ads and superseded PDFs. None prevents a pasted-post prototype.

## Layout verification (added after review)

Goal: a generated CV never ships with overflow, clipping, or more than two pages.

1. **Size limits before writing.** Each template section declares its capacity (max bullets, max chars per bullet, max jobs/skills/projects), measured against the two-page Letter template. The zod output schema enforces these limits, so an oversized draft is rejected and the AI is asked to shorten it before rendering.
2. **Automatic check after rendering.** After the PDF renders:
   - Assert the page count is ≤ 2.
   - Use react-pdf render callbacks (`render`/`onRender`, `wrap={false}` on atomic blocks, `minPresenceAhead` on headings) to detect clipped or orphaned sections.
   - Extract the PDF text (e.g. pdfjs) and assert every approved line is present, in order.
   - On failure, ask the AI once to shorten the lowest-priority items, re-render, then show a warning if it still fails.
3. **Preview before approval.** The review screen renders the real PDF pages (same revision, same renderer). Approval is blocked while a layout check is failing, unless you explicitly override it.
4. **Tests with extreme content (once the template is stable).** Fixture drafts with min, max and pathological content (longest allowed text, fewest items, long unbroken words and URLs). Rasterize the pages and compare them against saved snapshots in CI to catch template regressions.

Items 1–3 belong in MVP steps 1 (the `packages/cv` refactor) and 6 (approval). Item 4 follows once the template is stable.

## Block descriptors (AI-readable component docs)

Each CV block in `packages/cv` ships a descriptor next to its component, like a skill file, so the model knows what the block is for and how to fill it well.

```ts
// packages/cv/src/blocks/ExperienceBlock/ExperienceBlock.descriptor.ts
export const experienceBlock = defineBlock({
  id: 'experience',
  purpose: 'Show roles most relevant to the job, newest first.',
  whenToUse: 'Always. Order by relevance to the requirements, not just date.',
  whenToAvoid: 'Roles with no fact matching any requirement, when space is tight.',
  guidance: [
    'Lead with outcome, then how. One idea per bullet.',
    'Mirror the job post vocabulary only where a cited fact supports it.',
  ],
  tone: 'Confident, concrete, no buzzwords.',
  limits: { items: [2, 4], bulletsPerItem: [2, 4], charsPerBullet: 140 },
  schema: ExperienceBlockSchema, // zod: props + fact-ID citations
  examples: [/* one good, one bad with why */],
});
```

- **Single source of truth:** a block registry collects every descriptor. From it we generate (a) the system prompt section that describes the available blocks, (b) the structured-output JSON schema, and (c) the size limits used by layout verification. Prompt, validation and layout can't drift apart.
- **The model composes, the code decides:** the AI chooses which blocks to use, their order and their content, within the limits. The template enforces placement and page breaks.
- **Personality blocks** (side projects, interests, "how I work") get their own descriptors with guidance on when to include them, e.g. only when they reinforce a requirement or fill leftover space.
- **Versioning:** descriptor changes bump `template_version` on the run, so old drafts can still be re-rendered.
- **Evaluation:** keep a few saved job posts as fixtures and re-run them when descriptors change, comparing block choices and validation failures.

Fits into MVP step 1 (the `packages/cv` refactor) and step 4 (the prompt/schema is built from the registry).
