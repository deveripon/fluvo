# Fluvoc: where the build stands (2 Dec 2026)

Done and checked (production build passes, typecheck and lint clean, 21 unit tests pass, every screen walked on a Pixel 7 viewport and at 360px wide with no console errors and no sideways scroll, light and dark):

- Today, Learn (days, day page with Words and Sentences), Words search, Practice hub, 8 drill kinds, flashcards with FSRS, Talk (voice partner, /api/talk, needs ANTHROPIC_API_KEY), Me (stats, heatmap, settings, backup and restore), Fluvoc logo and icons, PWA install and offline.
- Learning material on screen: Sentences, the 12 tenses (grid, one page per tense), 111 irregular verbs (with Test yourself), 30 idioms, work phrases by situation (`phrases.json`, 7 situations, 56 lines) and common mistakes (`mistakes.json`, 26). Learn has tiles for all six and today's sentences. Today has a tense, idiom, mistake and verb of the day.
- Profile on the phone: first-run setup at /welcome (name, picture, work line, target of 1, 3 or 6 months or custom, practice times). Today, Me, Talk, Practice and the sidebar read it; nothing personal is in the code. Saved with progress and in backups (backup version 2).
- Endless practice: the flashcard feed is one flat sheet of cards split by dashed lines that scrolls up and down; a tap flips a card to its answer and back, it keeps adding cards and lets a grade be changed. Finished cards are under Words → Learned (/words?f=learned, also from Learn's Learned count and Practice → Learned words); drills and the four grammar games (/quiz/tense, verbs, idioms, mistakes) add sets of ten forever. Records (best session, best run, grammar answers) are kept on Me.
- Talk: Sonnet 5.5 by default (ANTHROPIC_MODEL overrides), the best English voice on the phone with a voice picker on Me, a coach prompt built from the profile, and phrases for each scenario.
- Removed from the menu: Parent, Institution, Content studio and the outside website link. PLUS-MCQ's own code for those is still in the repo, unused.

Next, in order:
1. Supabase: accounts and synced progress, profile and targets (words stay in days.json). Needs a Supabase project; write the ADR first.
2. Daily task: each morning before 7 AM add 50 words and 10 sentences with `pnpm add-day`, commit and push so Vercel redeploys.
3. Clean-up: delete PLUS-MCQ's unused surfaces (parent, org, studio, admin, commerce and their data) once confirmed, and set the SPA build's title to Fluvoc.
