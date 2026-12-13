# Security and Production Hardening Audit

## What was checked

- Whether `.env` is tracked or ignored by Git.
- Git history for the database credential pattern named in the assignment.
- Whether `.env.example` contains real credentials.
- The Express API middleware, database queries, and available routes.
- The existing development and production Dockerfiles and Compose configuration.
- HTTP headers, CORS behavior, input validation, result limits, and rate limiting.

## Findings and changes

- `.env` is not present or tracked, and `.gitignore` excludes it.
- The history search found one matching commit: `6b72c21efe37082d45e6e5ed725b104e7378b6ea`. The fixed, weak development database credential appeared as a literal in `.env.example` and as a fallback in `docker-compose.yml`. The credential itself is deliberately not repeated here. Its current defaults were removed from the development Compose file and replaced with required environment variables. `.env.example` now uses an obvious placeholder.
- The matching commit is the repository's root commit. Removing the credential from history would therefore rewrite that commit and all commits after it, changing their hashes. The history was not rewritten. If the credential was ever used outside disposable local development, replace it everywhere it was used. Any history rewrite should be coordinated and authorized separately.
- The Express API now uses Helmet, removes `X-Powered-By`, applies CORS from `FRONTEND_URL`, limits JSON bodies to 10 KB, and limits `/api` to 100 requests per 15 minutes.
- Property filters reject malformed, negative, unsupported, repeated, and unknown input before querying the database. Property types use an allowlist, SQL values remain parameterized, and the query returns at most 50 rows.
- There are no sensitive write/action routes or administrative routes in this project, so no unrelated routes or API-key requirement were added. There is also no Redis dependency in the project.
- The existing `client/Dockerfile` is already a multi-stage production build using Nginx, so it was reused rather than duplicated. Its Nginx configuration now adds a Content Security Policy and other browser security headers, supports SPA routing, and forwards proxy information to the API.
- A separate `server/Dockerfile.prod` builds the API and runs it as the non-root `node` user. `docker-compose.prod.yml` keeps PostgreSQL and the API off published host ports, uses a persistent database volume and health checks, and gives the frontend its own reachable network. The production database and API share an internal-only network.
- The API rate limiter uses in-memory storage. If the API is later scaled to multiple instances, configure a shared rate-limit store so the limit applies across all instances.

## Files created

- `server/Dockerfile.prod`
- `docker-compose.prod.yml`
- `docs/security-production-hardening-audit.md`

## Files modified

- `.env.example`
- `README.md`
- `client/nginx.conf`
- `docker-compose.yml`
- `server/package.json`
- `server/package-lock.json`
- `server/src/index.ts`

## Verification performed and results

- Git branch: `security-and-production-hardening-audit`; worktree was clean before work began.
- `git ls-files -- .env`: no tracked `.env` file.
- `git check-ignore -v .env`: ignored by the `.env` rule in `.gitignore`.
- The history search found one commit, listed above. A scan of current tracked files found no current copy of that credential pattern.
- `.env.example` password and database URL settings were checked and are placeholders.
- Server `npm run build`: passed.
- Client `npm run build` (including TypeScript): passed.
- Server `npm audit --omit=dev --audit-level=high`: passed with 0 reported vulnerabilities.
- `docker compose config --quiet` for both development and production Compose files: passed.
- Production API and frontend images built successfully. All three production test services (frontend, API, and PostgreSQL) reached healthy status.
- API health endpoint connected to PostgreSQL successfully.
- Backend Helmet headers and removal of `X-Powered-By` were checked directly.
- Frontend CSP, framing, MIME, and referrer headers were checked. The API proxy returns one frontend CSP rather than duplicate API and Nginx policies.
- Allowed and untrusted CORS origins were checked. The response is pinned to the configured frontend origin, not `*` or the untrusted origin. CORS is a browser policy, not authentication.
- Negative, malformed, and SQL-shaped prices; unsupported property types; and unknown query parameters returned HTTP 400.
- An oversized JSON body returned HTTP 413.
- With 58 rows in the isolated test database, the properties endpoint returned exactly 50.
- After resetting the API limiter, requests 1–100 succeeded and request 101 returned HTTP 429.
- The production API ran as UID `1000`. Only the frontend port was published; PostgreSQL and the API had no host port bindings.
- `git diff --check`: passed.

The isolated production test stack and its test database volume were removed after testing. The existing development containers were not stopped and remain running.

## Items not applicable or not tested

- No Redis service exists, so Redis networking, persistence, and health checks do not apply.
- There are no administrative or sensitive-action routes, so API-key enforcement and a 5-per-hour sensitive-action limiter were not added or tested.
- No production domain or TLS terminator is configured in this repository. HTTPS and HSTS must be configured at the production ingress/reverse proxy; HSTS was not forced for the local HTTP test.
- No real production credentials or external deployment environment were available for testing.

## Remaining production setup

1. Set `POSTGRES_PASSWORD`, `DATABASE_URL`, and `FRONTEND_URL` in the deployment environment or a secret manager. The database password in `DATABASE_URL` must match `POSTGRES_PASSWORD`; do not commit a populated `.env`.
2. Set `FRONTEND_URL` to the exact public frontend origin and `CLIENT_PORT` to the intended host port.
3. Configure HTTPS at the public ingress and add HSTS there once HTTPS is confirmed.
4. If the existing default credential was ever used outside disposable local development, rotate it. Decide separately whether coordinated Git-history cleanup is necessary; it has not been done.
5. If running more than one API instance, configure a shared rate-limit store.

## Chaos & Resilience Drill Log

`EVIDENCE.md` was not present. This section is in the existing audit document to avoid creating a duplicate evidence file.

### Results recorded so far

- **Database disconnect:** Not run. Code inspection shows the health, property, and sponsor routes catch PostgreSQL query errors and return an error response instead of terminating the server. No database records were changed during this work.
- **API error and retry:** Implemented a visible loading state, accessible error message, HTTP/JSON response checks, network-error handling, and a retry button. The frontend build passed; an outage and retry were not simulated.
- **Broken property image:** Implemented a 16:9 inline SVG fallback. The frontend build passed; the browser `onError` path was not triggered during this work.
- **BullMQ retries:** Not applicable. This repository has no BullMQ package, worker, queue, Redis service, or ingestion directory. No retry configuration or jobs were added. Therefore the three-total-attempt behavior was not tested.
- **RESO/manual sync:** Not applicable. No RESO integration, manual sync endpoint, or admin authentication exists. No external request was made and no URL was changed.
- **Keyboard navigation:** Focus styles and native labeled controls/buttons are present by code inspection. Manual keyboard testing was not performed.
- **Screen reader:** Not tested with a screen reader; no announcements are claimed.
- **Automated checks:** Frontend TypeScript/production build passed. Backend TypeScript build passed. The project has no lint or automated test scripts and no existing automated test files.

### Manual drill checklist

Complete this only against the local development Compose stack, never a production stack. Do not remove the database volume.

- [ ] **Database disconnect:** Stop only the development `db` service. Confirm `/health` reports unavailable and the page keeps its header/filters while showing the error. Restore the service and confirm retry succeeds and existing listings remain.
- [ ] **API outage/retry:** Stop only the development `api` service. Confirm the page shows an accessible error and a working Retry Connection button. Restore the API and confirm retry succeeds.
- [ ] **Broken image:** Trigger the property image error locally in browser developer tools. Confirm the SVG message appears, alt text remains meaningful, and the card grid stays aligned. Reload to restore the normal image.
- [ ] **BullMQ retry:** Not applicable until a real ingestion worker and queue are added.
- [ ] **Keyboard:** Tab through navigation and filters; activate Find a home and Retry Connection; toggle a favorite using Enter and Space.
- [ ] **Screen reader:** Check page headings, sponsor disclosure/new-tab notice, error/retry announcement, property image text, and favorite pressed state with an installed screen reader.

These are unchecked because the corresponding manual drills were not executed.
