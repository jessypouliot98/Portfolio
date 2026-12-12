# Self-hosting CV Studio (Docker Compose / TrueNAS)

The stack is two containers: `app` (Next.js, port 3000) and `db` (PostgreSQL 17). Pending migrations run automatically on app start. Generated PDFs are never stored; they are rendered on demand.

## What you provide

| Item | Where |
|---|---|
| `context.yaml` (your private profile, see `apps/cv-studio/context.example.yaml`) | Host file mounted read-only at `/config/context.yaml` |
| Gemini API key and model id | `GEMINI_API_KEY`, `GEMINI_MODEL` (no default: pick a current model available to your key) |
| Studio password (user name is `owner`) | `CV_STUDIO_PASSWORD` |
| Database password | `POSTGRES_PASSWORD` |
| Data directory for Postgres | `DATA_DIR` |

Copy `apps/cv-studio/.env.docker.example` to `.env` beside `docker-compose.yml` and fill it in.

## Build the image

From the repository root:

```sh
docker build -f apps/cv-studio/Dockerfile -t cv-studio:latest .
```

Or `docker compose up -d --build` from `apps/cv-studio/`.

## TrueNAS SCALE

TrueNAS custom apps can't build from this repository, so they pull a ready image. The `CV Studio image` GitHub Action publishes one on every push to `main` that touches the studio:

- `ghcr.io/jessypouliot98/cv-studio:latest` (newest `main`)
- `ghcr.io/jessypouliot98/cv-studio:sha-<commit>` (pin a specific build)

Set `CV_STUDIO_IMAGE` to one of these. GHCR creates new packages as private: after the first publish, either make the package public (GitHub → your profile → Packages → `cv-studio` → Package settings → Change visibility), or log TrueNAS in to `ghcr.io` with a GitHub personal access token that has `read:packages`. The image is `linux/amd64` and contains no personal data; your context file and secrets are supplied at runtime. To update, pull the new image and redeploy the app in TrueNAS.

Without the registry, copy a local build directly: `docker save cv-studio:latest | ssh <truenas> docker load`.

Then Apps → Discover Apps → Custom App → Install via YAML, paste `apps/cv-studio/docker-compose.yml` with the `build:` section removed, and replace the `${…}` variables with values (or use the app's environment settings). Point `DATA_DIR` and `CONTEXT_FILE` at a dataset, e.g. `/mnt/<pool>/apps/cv-studio/data` and `/mnt/<pool>/apps/cv-studio/context.yaml`. The Postgres data directory must be writable by UID 70 (`postgres` in the Alpine image).

## Notes

- Sign-in is HTTP Basic auth. Keep it on your LAN or VPN, or put it behind a TLS reverse proxy before exposing it.
- `/healthz` is the only unauthenticated route and returns `ok`.
- Back up `DATA_DIR/postgres` (or `pg_dump`) and your `context.yaml`.
- Editing `context.yaml` takes effect on the next request; no restart needed.

## From a listing to a PDF

1. Paste 40–30,000 characters or import a public HTTPS URL. LinkedIn accepts `/jobs/view/<id>`, title slugs ending in the ID, and `/jobs/collections/…` or `/jobs/search/…` with `currentJobId=<id>`. Locale hosts such as `ca.linkedin.com` work. A short `lnkd.in` link must redirect directly to a supported LinkedIn job URL.
2. Check the title, company, location and requirements. Long imports stop at 30,000 characters. If the listing is blocked, expired or requires sign-in, paste the text instead. Failed imports leave existing text in place. No LinkedIn account or cookies are needed.
3. Generate the draft. Keep the run URL to revisit it. Compare each line with its cited facts and check unmatched requirements against the original posting. Save edits before switching layouts or approving. Regeneration replaces saved edits after confirmation.
4. Inspect the saved PDF. Fix layout warnings or explicitly override them. Approval locks the saved version and exposes the download link. If another tab changed the run, copy any unsaved edits before reloading.

The app needs outbound HTTPS to Gemini. URL import also needs DNS and HTTPS access to the listing host, including `www.linkedin.com` for guest postings and `lnkd.in` for short links. Pasting skips listing requests.
