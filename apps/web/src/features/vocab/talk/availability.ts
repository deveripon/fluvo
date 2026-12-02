/**
 * Whether Talk, the spoken-English coach, is open. Fluvoc is released free for six months, and Talk
 * is the one feature that costs money per use, because every reply is a call on Ripon's own
 * Claude key. Until it opens, the Talk tab stays but its screen is read only with "coming soon"
 * (Ripon, 2 Dec 2026), and POST /api/talk refuses without calling the API. Set to true to open it.
 */
export const TALK_OPEN = false;
