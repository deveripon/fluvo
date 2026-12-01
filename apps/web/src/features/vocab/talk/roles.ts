/**
 * The Talk scenarios and the wire format shared by the Talk screen and POST /api/talk.
 * No "use client": the route handler reads this file too.
 */

export const TALK_ROLES = ["standup", "client", "interview", "smalltalk", "free"] as const;
export type TalkRole = (typeof TALK_ROLES)[number];

export const isTalkRole = (v: unknown): v is TalkRole => typeof v === "string" && (TALK_ROLES as readonly string[]).includes(v);

export interface TalkTurn {
  role: "user" | "assistant";
  content: string;
}

export interface TalkRequest {
  role: TalkRole;
  messages: TalkTurn[];
  /** Today's words, as "word (Bangla meaning)". */
  words?: string[];
  /** Today's sentences in English. */
  sentences?: string[];
}

/** Limits enforced by the route and respected by the screen. */
export const TALK_LIMITS = { turns: 20, chars: 1000, words: 60, wordChars: 80, sentences: 12, sentenceChars: 300, bodyBytes: 48_000 } as const;

/** Line prefixes the coach uses for the correction and the Bangla hint (see the system prompt). */
export const BETTER_PREFIX = "Better:";
export const BANGLA_PREFIX = "Bangla:";

export interface ParsedReply {
  /** What the coach says; this part is read aloud. */
  say: string;
  better?: string;
  bangla?: string;
}

const PREFIXES = [BETTER_PREFIX, BANGLA_PREFIX];

/**
 * Splits a reply (also while it is still streaming) into the spoken part, the "Better:" correction
 * and the "Bangla:" hint. A half-arrived prefix on the last line is hidden so it never flashes.
 */
export function parseReply(text: string): ParsedReply {
  const lines = text.split("\n");
  const say: string[] = [];
  let better: string | undefined;
  let bangla: string | undefined;
  let current: "say" | "better" | "bangla" = "say";
  lines.forEach((raw, i) => {
    const line = raw.replace(/^\s*[*_]+|[*_]+\s*$/g, "").trimStart();
    const lower = line.toLowerCase();
    if (lower.startsWith(BETTER_PREFIX.toLowerCase())) {
      current = "better";
      better = line.slice(BETTER_PREFIX.length).replace(/^[*_\s]+/, "").trim();
      return;
    }
    if (lower.startsWith(BANGLA_PREFIX.toLowerCase())) {
      current = "bangla";
      bangla = line.slice(BANGLA_PREFIX.length).replace(/^[*_\s]+/, "").trim();
      return;
    }
    const last = i === lines.length - 1;
    if (last && line.length > 0 && PREFIXES.some((p) => p.toLowerCase().startsWith(lower))) return;
    if (current === "better") better = [better, line].filter(Boolean).join(" ");
    else if (current === "bangla") bangla = [bangla, line].filter(Boolean).join(" ");
    else say.push(raw);
  });
  return { say: say.join("\n").trim(), better: better || undefined, bangla: bangla || undefined };
}
