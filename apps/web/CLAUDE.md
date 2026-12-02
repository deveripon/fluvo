@AGENTS.md

# Fluvoc

Goal: one all-in-one app for Ripon to learn English and speak it fluently: daily words and sentences, idioms, irregular verbs, tenses and grammar, interactive practice, and spoken conversation.

## Rules

- Every image in the app is a 3D image: the Fluent 3D emoji in `public/3d` through `Emoji3D`. No flat icons as pictures, no photos, no 2D illustrations. Lucide icons stay only as small UI glyphs (tabs, buttons, chevrons).
- Each word and sentence names its picture in `days.json` (`emoji`), and that name must exist in `public/3d`.
- Old days in `src/data/vocab/days.json` are never edited or removed; ids stay stable.
- No generic filler icons ("slop" icons: a lucide icon in a tinted circle standing in for a picture, decorative icon rows). Where a screen needs a picture, it is a 3D emoji or the app logo.
- Pictures and the logo are interactive: they react to the person (a gentle spring on tap or press, a small pop or wiggle when a card is answered, the celebration bursts on success), done with `motion` and switched off under reduced motion. Never decoration that moves on its own all the time.
- Mascot pictures stay calm and few: one main picture per card or section, not a cluster.
