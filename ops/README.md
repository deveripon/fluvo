# Ops

What the front end ships for running PLUS-MCQ in production, and the scripts the NestJS team runs on the Hostinger VPSs.

## OBS-01 Error and performance monitoring

- The web app reports uncaught errors, error-boundary errors, route changes and Web Vitals (LCP, INP, CLS) to `POST /v1/telemetry` with the device's network type, memory, user agent and whether it runs as an installed app. See `apps/web/src/lib/telemetry.ts`, `instrumentation-client.ts`, `components/providers/web-vitals.tsx`, `app/error.tsx` and `app/global-error.tsx`.
- With the mock API (`NEXT_PUBLIC_API_MODE` unset) nothing leaves the browser.
- The NestJS side forwards these, with its own exceptions, to a self-hosted GlitchTip (Sentry-compatible) on the staging box. Set `NEXT_PUBLIC_RELEASE` at build time so reports carry the release.

## OBS-02 Live exam load test

`loadtest/live-exam.js` is a k6 script: lobby fills over 4 minutes, the paper unlocks at once, answers are flushed every 15 seconds in batches, then everyone submits. Run it at 50,000 and 100,000 students against staging before every live-exam release. Thresholds: paper p95 under 300 ms, answer flush p95 under 250 ms, submit p95 under 500 ms, under 0.1% failed requests.

## OBS-03 Daily backups and restore drill

`backup/pgbackrest.conf` sets up point-in-time recovery for PostgreSQL 17: weekly full, daily differential, continuous WAL to Cloudflare R2, encrypted. `backup/restore-drill.sh` restores to a scratch cluster on the first of each month and fails if key tables come back empty.

## OBS-04 Status page

Public at `/status` in the web app; in production it reads the NestJS health endpoints and Uptime Kuma.
