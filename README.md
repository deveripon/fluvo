# Fluvoc

A daily English vocabulary app: 50 new words every morning, each with its Bangla meaning and an example sentence, learned on flashcards and kept with spaced repetition (FSRS). Built on the PLUS-MCQ web app: same Next.js setup, design system, shell, PWA and copy system.

The first visit opens a short setup at `/welcome`: your name, picture and work line, a target (1, 3 or 6 months, or custom) and your two practice times. Everything personal on screen comes from that profile, kept on the phone.

| Tab | What it does |
| --- | --- |
| Today | Greeting, streak, today's goal and the two sessions at your times, your target, the word of the day, new words, review, and today's lessons (a tense, an idiom, a mistake and a verb) |
| Learn | Sentences, the 12 tenses, irregular verbs, idioms, work phrases and common mistakes, today's sentences, and every day's list (old days are never removed) |
| Practice | Today's review and forecast, eight word and sentence drills, four grammar games, hard words and verbs |
| Talk | A spoken partner for stand-ups, client calls, interviews and small talk, with phrases for each |
| Me | Profile, target, stats, records, activity, settings (voice, speed, practice times, daily goal), install, backup and restore |

Study sessions run full-screen at `/study/<mode>` (`new`, `review`, `hard`, `day`, `quick`, `verbs`, `word`) as one vertical feed of cards that never runs out. Drills run at `/drill/<kind>` and grammar games at `/quiz/<game>` (`tense`, `verbs`, `idioms`, `mistakes`), both endless.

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
3. Environment variables: `ANTHROPIC_API_KEY` for Talk (and optionally `ANTHROPIC_MODEL`, default `claude-sonnet-5-5`), and optionally `NEXT_PUBLIC_SITE_URL=https://<your-domain>`.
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

Progress (one FSRS card per word, a daily log for the streak and sessions, settings, the profile and records) is stored in the browser's local storage under `fluvo-v1`. Me → Back up progress downloads it as a JSON file, and Restore loads it on another device.

## Code

```
apps/web/src
  app/(student)/   today, learn, learn/[day], review, words, me
  app/(focus)/     study/[mode]: the full-screen study player
  features/vocab/  today, learn, words, review, me, study
  features/vocab/grammar/  tenses, verbs, idioms, phrases, mistakes and the grammar games
  features/vocab/profile/  first-run setup, profile and target editors
  lib/vocab.ts     word bank types and helpers
  lib/grammar.ts   the reference content and the daily lessons
  lib/profile.ts   profile, target and clock rules (unit tested)
  lib/voice.ts     picks the best English voice
  lib/fsrs.ts      FSRS-4.5 scheduler (from PLUS-MCQ)
  stores/vocab-store.ts  progress, profile and records, with selectors
  data/vocab/days.json   the words
  data/vocab/grammar.json, phrases.json, mistakes.json   the reference content
scripts/add-day.mjs      validates and appends one day
```

The rest of `src/features`, `src/components` and `src/lib` is PLUS-MCQ's own code, kept so the shared shell and components work unchanged.
