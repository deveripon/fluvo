# Fluvo: where the build stands (1 Dec 2026)

Done and checked (production build passes, typecheck and lint clean, 11 screens checked on a Pixel 7 viewport with no errors or sideways scroll, progress saving tested):
Today, Learn (days, day page with Words and Sentences), Words search, Practice hub, 8 drill kinds, flashcards with FSRS, Talk (voice partner, /api/talk, needs ANTHROPIC_API_KEY), Me (stats, heatmap, settings, backup and restore), Fluvo logo and icons, PWA install and offline.

Content ready but not on screen yet: apps/web/src/data/vocab/grammar.json (12 tenses, 111 irregular verbs, 30 idioms), read through apps/web/src/lib/grammar.ts.

Next, in order:
1. Learn tab: tiles for Sentences, Tenses, Irregular verbs, Idioms; today's sentences on the Learn page. Routes exist with placeholders: /learn/sentences, /learn/tenses, /learn/tenses/[tense], /learn/verbs, /learn/idioms (files in src/features/vocab/grammar and src/features/vocab/learn/sentences-view.tsx).
2. Target planner: presets (1, 3, 6 months) and fully custom targets; first-run setup asking for name and target instead of the hard-coded "Ripon".
3. Supabase: accounts and synced progress and targets (words stay in days.json).
4. Daily task: each morning before 7 AM add 50 words and 10 sentences with `pnpm add-day`, commit and push so Vercel redeploys.
