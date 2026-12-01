# Fluvo

A daily English vocabulary app: 50 new words every morning, each with its Bangla meaning and an example sentence, learned on flashcards and kept with spaced repetition (FSRS). Built on the PLUS-MCQ web app: same Next.js setup, design system, shell, PWA and copy system.

| Tab | What it does |
| --- | --- |
| Today | Streak, today's goal, the morning (8–9 AM, new words) and evening (6–7 PM, review) sessions, the new words of the day and today's review |
| Learn | Every day's list, newest first. Old days are never removed |
| Review | Words due today, hard words, a 7-day forecast and how the schedule works |
| Words | Search every word in English or Bangla, filter by due, hard, new or mastered |
| Me | Stats, activity, settings (Bangla first, read aloud, voice speed, daily goal), install, backup and restore |

Study sessions run full-screen at `/study/<mode>`: `new`, `review`, `hard`, `day`, `quick`, `verbs`, `word`.

## Run it

Needs Node 20.9 or newer and pnpm 10 (through Corepack):

```bash
corepack enable
pnpm install
pnpm dev            # http://localhost:3000
pnpm build && pnpm start
```

## Deploy on Vercel

1. Import the GitHub repo in Vercel.
2. Root directory: `apps/web`. Framework: Next.js. Vercel picks up pnpm from the lockfile.
3. Optional environment variable: `NEXT_PUBLIC_SITE_URL=https://<your-domain>`.
4. Deploy. Every push to `main` redeploys.

## Install on the phone

Open the deployed site in Chrome on Android, then menu → "Install app" (or "Add to home screen"). It opens full-screen on Today, like a native app, and works offline: the word bank ships inside the app and progress is saved on the phone.

## The daily words

The words live in `apps/web/src/data/vocab/days.json`, one entry per day. A new day is added with:

```bash
pnpm add-day new-words.json            # date defaults to today in Dhaka
pnpm add-day new-words.json --dry-run  # validate only
```

`new-words.json` is an array of 50 words: 15 `work`, 15 `speaking`, 10 `verbs` (with `forms` like `"begin – began – begun"`) and 10 `everyday`, each `{ group, en, bn, example }`. The script refuses a batch that repeats an earlier word, has the wrong mix or count, an empty field, or a date that already exists, so a bad batch never reaches the app. Commit and push the changed `days.json`; Vercel redeploys in about a minute.

Word ids are the day's date plus an index (`2026-12-01-07`), so progress on old words keeps working as days are added.

## How progress is kept

Progress (one FSRS card per word, a daily log for the streak and sessions, settings) is stored in the browser's local storage under `fluvo-v1`. Me → Back up progress downloads it as a JSON file, and Restore loads it on another device.

## Code

```
apps/web/src
  app/(student)/   today, learn, learn/[day], review, words, me
  app/(focus)/     study/[mode]: the full-screen study player
  features/vocab/  today, learn, words, review, me, study
  lib/vocab.ts     word bank types and helpers
  lib/fsrs.ts      FSRS-4.5 scheduler (from PLUS-MCQ)
  stores/vocab-store.ts  progress store and selectors
  data/vocab/days.json   the words
scripts/add-day.mjs      validates and appends one day
```

The rest of `src/features`, `src/components` and `src/lib` is PLUS-MCQ's own code, kept so the shared shell and components work unchanged.
