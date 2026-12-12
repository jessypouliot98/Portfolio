# Studio MVP

The Studio uses Gemini structured output (REST generateContent with responseJsonSchema). Set GEMINI_API_KEY and GEMINI_MODEL to a model available to your key; there is no default model so a retired id fails loudly. A server response of 5xx gets one delayed retry. Client errors, quota errors, connection failures and missing configuration stop immediately. Invalid output or layout warnings allow one more generation with feedback. Only records with publishable evidence and their public facts enter the prompt. Identity and contact stay local. Review flags are heuristics and the owner judges whether evidence supports each claim.

Use Node 22.16+ or Node 24 for PDF verification. Install dependencies at the repository root, copy apps/cv-studio/.env.example to apps/cv-studio/.env.local, set its values and run `npm run migrate -w cv-studio` against the private Postgres database. Run npm run dev -w cv-studio. Sign in with username owner and the configured password over HTTPS in deployment.

CV_CONTEXT_PATH accepts an absolute file path or a private HTTPS URL. Keep immutable copies outside the repository. Draft review requires the original context bytes. Draft edits update a single run. Approval freezes that run. Preview and download share versioned Letter renderers with local Roboto. Classic places experience and projects beside supporting sections. Project-forward puts projects before other sections in a single column. Slot capacity counts blocks. The owner may approve a saved preview with an explicit layout override after fallback. Keep the public website on its existing template. Bump the template version when changing block limits or rendering and retain the old renderer when supporting historical versions.

URL import accepts public HTTPS HTML only. The fetcher checks every DNS answer, pins the connection to one verified address and limits responses to 1 MiB and six seconds per request. Ordinary redirects are rejected. A single lnkd.in redirect may supply a LinkedIn job ID. The importer constructs the guest endpoint from the numeric ID and independently checks its DNS answers. It never requests the redirect target directly or sends login cookies. A guest response needs a title and at least 40 characters of description from JobPosting data or job-specific markup. A sign-in shell never falls through to generic body extraction. PDFs are streamed on request. Only PDF verification buffers bytes in memory.

Approval snapshots include cited public facts so evidence review also works offline. The first read of a legacy approval backfills its snapshot from context bytes matching its stored hash. Later reads use the stored snapshot.
The immutable baseline is the first generation for a run, including after regeneration. Older rows have an unknown baseline and display no edit markers.

Regeneration stores the context hash and template version used for verification. Changed context leaves draft text available for inspection. Legacy renderers retain their original slot order. Evidence checks fold ordinary words while comparing acronym and numeric tokens exactly. Generated requirement quotes must cover at least eight characters with whole-word boundaries.

Template 3 adapts the saved draft and public snapshot to CvDocument and uses CvPageA with the selected shared sections. Classic uses the portfolio columns. Project-forward uses a single column and leads with projects. Templates 1 and 2 retain their historical PDF components.

## Database access (Drizzle)

The `runs` table is defined in `apps/cv-studio/lib/db/schema.ts` and queried with Drizzle ORM over the `postgres` driver. Migrations live in `apps/cv-studio/drizzle/`:

- Change the schema, then run `npm run db:generate -w cv-studio` to generate the next SQL migration. Commit it with the schema change.
- SQL that Drizzle can't express (the trigger that keeps `generated_json` immutable) goes in a custom migration: `npx drizzle-kit generate --custom --name <name>`.
- `npm run migrate -w cv-studio` applies pending migrations; the Docker image runs it on every start. Drizzle tracks applied migrations in `drizzle.__drizzle_migrations`.
- `npm run db:studio -w cv-studio` opens Drizzle Studio to browse the data.

The earlier hand-written SQL migrations were replaced by a Drizzle baseline before any deployment. A database created by them is not compatible: drop and recreate it.
