import { TALK_OPEN } from "@/features/vocab/talk/availability";
import { BANGLA_PREFIX, BETTER_PREFIX, isTalkRole, TALK_LIMITS, type TalkRole, type TalkTurn } from "@/features/vocab/talk/roles";

/**
 * POST /api/talk: one turn of the spoken-English coach. Calls the Anthropic Messages API with plain
 * fetch, streams the reply back as plain UTF-8 text. Needs ANTHROPIC_API_KEY (and optionally
 * ANTHROPIC_MODEL). The key and upstream error bodies never leave the server.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

const API_URL = "https://api.anthropic.com/v1/messages";
// Sonnet 5.5: fast enough for a spoken reply and far better at natural conversation and gentle
// correction than Haiku (Ripon, 1 Dec 2026). ANTHROPIC_MODEL still overrides it.
const DEFAULT_MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 400;

/* ---------- Basic abuse protection: 60 requests per IP per hour, in memory per instance ---------- */

const WINDOW_MS = 60 * 60 * 1000;
const PER_WINDOW = 60;
const hits = new Map<string, { n: number; reset: number }>();

function allow(ip: string, now = Date.now()): { ok: boolean; retryAfter: number } {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  const h = hits.get(ip);
  if (!h || h.reset <= now) {
    hits.set(ip, { n: 1, reset: now + WINDOW_MS });
    return { ok: true, retryAfter: 0 };
  }
  if (h.n >= PER_WINDOW) return { ok: false, retryAfter: Math.ceil((h.reset - now) / 1000) };
  h.n += 1;
  return { ok: true, retryAfter: 0 };
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim() || "unknown";
}

function json(status: number, error: string, message: string, headers?: Record<string, string>) {
  return Response.json({ error, message }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/* ---------- Validation ---------- */

interface Valid {
  role: TalkRole;
  messages: TalkTurn[];
  words: string[];
  sentences: string[];
  name: string;
  about: string;
  phrases: string[];
}

/** One line of the learner's own text, without line breaks or quotes that could break the prompt. */
function line(v: unknown, chars: number): string {
  return typeof v === "string" ? v.replace(/[\r\n"`]+/g, " ").replace(/\s+/g, " ").trim().slice(0, chars) : "";
}

function strList(v: unknown, max: number, chars: number): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is string => typeof x === "string")
    .map((x) => x.trim().slice(0, chars))
    .filter(Boolean)
    .slice(0, max);
}

function validate(body: unknown): Valid | string {
  if (!body || typeof body !== "object") return "The request body must be a JSON object.";
  const b = body as Record<string, unknown>;
  if (!isTalkRole(b.role)) return "Unknown conversation role.";
  if (!Array.isArray(b.messages) || b.messages.length === 0) return "Send at least one message.";
  if (b.messages.length > TALK_LIMITS.turns) return `Send at most ${TALK_LIMITS.turns} messages.`;
  const raw: TalkTurn[] = [];
  for (const m of b.messages) {
    if (!m || typeof m !== "object") return "Each message must be an object.";
    const { role, content } = m as Record<string, unknown>;
    if (role !== "user" && role !== "assistant") return "Each message role must be user or assistant.";
    if (typeof content !== "string" || !content.trim()) return "Each message needs text.";
    if (content.length > TALK_LIMITS.chars) return `Each message must be under ${TALK_LIMITS.chars} characters.`;
    raw.push({ role, content: content.trim() });
  }
  // The API wants the first turn from the user and roles alternating: the coach's opening line gets
  // a short user turn before it, and repeated roles are merged.
  const messages: TalkTurn[] = raw[0].role === "assistant" ? [{ role: "user", content: "Hi! Let's start." }] : [];
  for (const m of raw) {
    const prev = messages[messages.length - 1];
    if (prev && prev.role === m.role) prev.content = `${prev.content}\n${m.content}`;
    else messages.push({ ...m });
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") return "The last message must be from the user.";
  return {
    role: b.role,
    messages,
    words: strList(b.words, TALK_LIMITS.words, TALK_LIMITS.wordChars),
    sentences: strList(b.sentences, TALK_LIMITS.sentences, TALK_LIMITS.sentenceChars),
    name: line(b.name, TALK_LIMITS.name),
    about: line(b.about, TALK_LIMITS.about),
    phrases: strList(b.phrases, TALK_LIMITS.phrases, TALK_LIMITS.phraseChars),
  };
}

/* ---------- The coach ---------- */

const SCENES: Record<TalkRole, string> = {
  standup: "Role-play a daily stand-up. You are the learner's friendly team lead. Ask what they did yesterday, what they are doing today and whether anything blocks them, then follow up on details.",
  client: "Role-play a call with a client of the learner's. If their work line says what they build, the call is about that; otherwise about a website or app project. Ask about progress, deadlines, a problem or a new request, and let them explain technical things in plain English.",
  interview: "Role-play a job interview for a role that fits the learner's work line (a senior role in their field; a web developer role if the line says nothing). You are the interviewer: ask one behavioural or practical question at a time and follow up on their answers.",
  smalltalk: "Have casual small talk like colleagues before a meeting: the weekend, food, the weather, family, sport, hobbies. Keep it light and natural.",
  free: "Have an open conversation about whatever the learner wants to talk about. If they have no topic, suggest one from daily life or work.",
};

function systemPrompt(v: Valid): string {
  const who = v.name ? `The learner's name is ${v.name}.` : "";
  const work = v.about ? `In their own words, their work is: ${v.about}. Ask about real things from that work where it fits.` : "";
  const words = v.words.length ? `Today's words they are learning: ${v.words.join("; ")}.` : "";
  const sentences = v.sentences.length ? `Today's sentences they are learning:\n- ${v.sentences.join("\n- ")}` : "";
  const phrases = v.phrases.length ? `Useful phrases for this conversation that you may model naturally:\n- ${v.phrases.join("\n- ")}` : "";
  return [
    "You are a friendly, patient English speaking coach for an adult learner whose first language is Bangla and who wants to speak English fluently at work. They practise on their phone; your replies are read aloud by text-to-speech and their messages come from speech recognition, so ignore small transcription glitches, missing punctuation and capitalisation.",
    who,
    work,
    SCENES[v.role],
    "Rules:",
    "- Reply in simple, natural spoken English: 2 to 4 short sentences. No lists, no markdown, no emoji, no headings.",
    "- End your spoken part with exactly one question that keeps them talking.",
    "- Where it fits naturally, use one or two of today's words or sentence patterns so he hears them in context. Never force them and never quiz him on them.",
    `- If their last message had a real grammar, tense, word-choice or phrasing mistake, add a new line starting with "${BETTER_PREFIX}" followed by a natural way to say what they meant, in one sentence. Be gentle. If their message was fine, leave this line out completely. Do not correct transcription glitches.`,
    `- Always finish with a new line starting with "${BANGLA_PREFIX}" and a very short Bangla hint (one sentence, in Bangla script) that explains your question, so he can follow if he is stuck.`,
    "- Never switch fully to Bangla. Even if they write in Bangla, answer in English and help them say it in English.",
    "- Match their level: short, clear sentences and everyday words, a little harder as they do well.",
    "- Stay kind and encouraging. Do not ask for personal or private details beyond normal conversation.",
    words,
    sentences,
    phrases,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Turns Anthropic's SSE stream into a plain text stream of the reply. */
function textStream(upstream: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const reader = upstream.getReader();
  let buffer = "";
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        const nl = buffer.indexOf("\n");
        if (nl >= 0) {
          const line = buffer.slice(0, nl).trim();
          buffer = buffer.slice(nl + 1);
          if (!line.startsWith("data:")) continue;
          let evt: { type?: string; delta?: { type?: string; text?: string } };
          try {
            evt = JSON.parse(line.slice(5).trim());
          } catch {
            continue;
          }
          if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta" && evt.delta.text) {
            controller.enqueue(encoder.encode(evt.delta.text));
            return;
          }
          if (evt.type === "message_stop") {
            controller.close();
            void reader.cancel().catch(() => {});
            return;
          }
          if (evt.type === "error") {
            controller.error(new Error("upstream stream error"));
            void reader.cancel().catch(() => {});
            return;
          }
          continue;
        }
        const { value, done } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
      }
    },
    cancel() {
      void reader.cancel().catch(() => {});
    },
  });
}

export async function POST(req: Request) {
  // Not open yet (free release): refuse before reading the key, so no reply is ever paid for.
  if (!TALK_OPEN) return json(503, "coming_soon", "Talk is coming soon.");
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return json(503, "not_configured", "The talk partner is not set up yet: add ANTHROPIC_API_KEY in Vercel → Settings → Environment Variables, then redeploy.");

  const limit = allow(clientIp(req));
  if (!limit.ok) return json(429, "rate_limited", "That's a lot of talking for one hour. Take a short break and try again soon.", { "Retry-After": String(limit.retryAfter) });

  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > TALK_LIMITS.bodyBytes) return json(413, "too_large", "The conversation is too long. Start a new conversation.");
  let text: string;
  try {
    text = await req.text();
  } catch {
    return json(400, "bad_request", "Could not read the request.");
  }
  if (text.length > TALK_LIMITS.bodyBytes) return json(413, "too_large", "The conversation is too long. Start a new conversation.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json(400, "bad_request", "The request body must be JSON.");
  }
  const v = validate(body);
  if (typeof v === "string") return json(400, "bad_request", v);

  let upstream: Response;
  try {
    upstream = await fetch(API_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL, max_tokens: MAX_TOKENS, stream: true, system: systemPrompt(v), messages: v.messages }),
      signal: req.signal,
    });
  } catch {
    return json(502, "upstream_unreachable", "Could not reach the AI service. Check your connection and try again.");
  }

  if (!upstream.ok || !upstream.body) {
    void upstream.body?.cancel().catch(() => {});
    if (upstream.status === 429 || upstream.status === 529) {
      const retry = upstream.headers.get("retry-after");
      return json(429, "upstream_busy", "The AI service is busy right now. Wait a few seconds and try again.", retry ? { "Retry-After": retry } : undefined);
    }
    if (upstream.status === 401 || upstream.status === 403) return json(502, "upstream_auth", "The AI service rejected the API key. Check ANTHROPIC_API_KEY in Vercel → Settings → Environment Variables.");
    if (upstream.status === 404 || upstream.status === 400) return json(502, "upstream_config", "The AI service did not accept the request. Check ANTHROPIC_MODEL in the environment variables.");
    return json(502, "upstream_error", "The AI service had a problem. Try again in a moment.");
  }

  return new Response(textStream(upstream.body), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
