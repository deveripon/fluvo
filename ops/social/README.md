# Fluvoc Facebook page tools

What and why: the tools that make the Fluvoc page's posts (Ripon, 2 Dec 2026: keep the page posting
twice a day so it reaches people). Everything is drawn by the app's own code, so posts look exactly
like the app, in Bangla, with its fonts and 3D pictures. Nothing here is part of the app or its build.

## The plan

- **Two posts a day, 9:00 and 20:00 Dhaka time,** 14 a week.
- **A week mixes** (Ripon, 2 Dec 2026: photo cards, reels, text, quizzes and polls): a picture card
  every morning (idioms, words, common mistakes, irregular verbs, work phrases, tenses), and in the
  evenings two-person chat reels, quiz reels, flashcard reels, word-of-the-day reels and about one
  text post a week (a challenge, or a poll people answer with reactions; the Planner has no poll).
- **Facebook schedules at most 29 days ahead,** so plan a month at a time at most.
- **Captions are in Bangla.** Each has a hook line, the lesson, a question that invites a comment,
  `fluvoc.vercel.app` and three hashtags (#Fluvoc plus two of #LearnEnglish, #ইংরেজিশিখি,
  #SpokenEnglish, #OfficeEnglish, #WordOfTheDay, #EnglishIdioms, #CommonMistakes,
  #IrregularVerbs, #EnglishGrammar).
- **Nothing is posted without Ripon's yes.** Each week's batch is shown to him first. After he
  approves, the posts are scheduled in Meta Business Suite's Planner for the Fluvoc page (in his
  Chrome, with Claude in Chrome), and Facebook publishes them on time.
- **Never repeat an item.** Check `weeks/*/plan.json` for what has already gone out.

## Making a week

1. **Build and start the app:** `cd apps/web && npx next build && npx next start -p 3100`.
2. **Write the plan** at `weeks/<first-day>/plan.json`. Copy the shape of `weeks/2026-12-03/plan.json`:
   - Each entry has `slot` (`YYYY-MM-DD HH:MM`, Dhaka time), `type` (Photo or Reel), `file`,
     `caption` and `status` (`draft`, then `approved`, then `scheduled`).
   - A picture post has `card: { kind, find }`. `kind` is idiom, word, mistake, verb, phrase or
     tense. `find` is the item's English text, as in `apps/web/src/data/vocab/*.json`; for a
     tense it is the tense id. Prefer the newest days in `days.json` for words.
   - A reel has `clip: <id>`. Add a spec for it in `clip/clips.json`:
     - A word reel is `type: "word"` with `word`, `emoji` (a name in `apps/web/public/3d`), `bn`,
       `example`, `hl` (the part of the example to highlight) and `exampleBn`, taken from `days.json`.
     - A chat reel is `type: "chat"` with `people` and four `lines` (who, en, bn, hl). Prefer
       lines from `phrases.json`, and write the rest in the same plain, natural office English
       with natural Bangla.
     - A quiz reel is `type: "quiz"` with `q` (the sentence with `___` for the blank), three
       `options`, `right` (the index of the answer) and `why` (one Bangla sentence). It counts down
       five seconds with ticks, then shows the answer with a chime.
     - A flashcard reel is `type: "flash"` with a `title`, an `en` line and five `cards`
       (en, bn, example, emoji) from `days.json`. Each card turns over to its meaning.
   - A text post has `type: "Text"` and only a caption.
     - The `theme` colours match the share cards: green `#0b7a55/#05452f`, blue
       `#1d5fb8/#0e356e`, violet `#5b3fc4/#321f80`, amber `#a85e06/#633500`, teal
       `#0b6b69/#043f3e`.
3. **Picture cards:** `node ops/social/cards.mjs weeks/<first-day>/plan.json`. Each card is dated
   its slot. Files go to `ops/social/out/<first-day>/`.
4. **Reels:** `node ops/social/clip/render.mjs <id> <id> ...`. Check a layout first with
   `PREVIEW=3,8 node ops/social/clip/render.mjs <id>`. Each reel comes with its own soft music,
   typing clicks, message sounds and the closing bell. Every reel has sound; check with
   `ffmpeg -i <file> -af volumedetect -f null -` (about -16 dB mean). A reel over 3.7 MB is
   encoded again in two passes so it stays under the 3.8 MB a browser upload allows.
5. **Look at every file before showing it.** Then send Ripon a contact sheet of the 14 posts and
   the captions, and wait for his yes.

## The explainer

`explainer/` holds the 44-second app explainer:
- `capture.mjs` records the real app screens.
- `index.html` and `stage.js` draw the frames from `timeline.mjs`.
- `render.mjs` encodes one file per scene.
- `audio.py` makes the music and the sound effects on the same timeline.

To make it again, run capture and audio, copy three Bangla share cards to `out/explainer/cards/`
(bn-word, bn-idiom, bn-progress), run render, then join the scenes with ffmpeg's concat demuxer and
add `soundtrack.wav`.
