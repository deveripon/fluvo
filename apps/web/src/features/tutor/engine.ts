import type { Locale, Question, TutorMessage } from "@plusmcq/contracts";
import { TUTOR_CARE, TUTOR_FILTERS, TUTOR_PERSONAL, TUTOR_REFUSAL, TUTOR_SCRIPT } from "@/data/tutor";
import { optionLabel } from "@/lib/format";
import { calc, findSums, tidy } from "@/lib/calc";
import type { Grounding } from "./actions";

/**
 * Prototype stand-in for POST /v1/tutor/messages. The rules are the real service's:
 * a safety filter runs first (TUT-05); arithmetic is done by code (TUT-06); answers come from our
 * verified question, explanation and concept card, and below the match bar the tutor says it
 * isn't sure (TUT-04); Socratic mode guides first and offers the full solution after two tries (TUT-02).
 * Only the wording would come from the language model.
 */

export type SafetyReason = (typeof TUTOR_FILTERS)[number]["reason"];
type Ctx = { question?: Question; ground?: Grounding | null };

const id = () => `tm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
const now = () => new Date().toISOString();
const BN = "০১২৩৪৫৬৭৮৯";
const num = (n: string, locale: Locale) => (locale === "bn" ? n.replace(/\d/g, (d) => BN[Number(d)]) : n);

export function safetyCheck(text: string): SafetyReason | null {
  return TUTOR_FILTERS.find((f) => f.test.test(text))?.reason ?? null;
}

function refusal(reason: SafetyReason, locale: Locale): TutorMessage {
  const text = reason === "upset" ? TUTOR_CARE : reason === "personal" ? TUTOR_PERSONAL : TUTOR_REFUSAL;
  return { id: id(), role: "tutor", text: text[locale], at: now(), refused: reason !== "upset", flagged: true };
}

/** TUT-06: checks or works out the sums in a message. */
function sumsReply(text: string, socratic: boolean, locale: Locale): TutorMessage | null {
  const sums = findSums(text);
  if (!sums.length) return null;
  const checked = sums.map((s) => ({ expression: s.expression, result: tidy(calc(s.expression)!) }));
  const claims = sums.filter((s) => s.claimed !== undefined);
  if (claims.length) {
    const wrong = claims.filter((s) => Math.abs(calc(s.expression)! - s.claimed!) > 1e-6 * Math.max(1, Math.abs(s.claimed!)));
    if (!wrong.length)
      return { id: id(), role: "tutor", at: now(), checked, text: locale === "bn" ? "ঠিক হয়েছে, হিসাব মিলেছে। এবার পরের ধাপ: এই মান দিয়ে প্রশ্নের কোন অংশের উত্তর পেলে?" : "That's right; the arithmetic checks out. Next step: which part of the question does that value answer?" };
    const w = wrong[0];
    return socratic
      ? { id: id(), role: "tutor", at: now(), text: locale === "bn" ? `${num(w.expression, locale)}-এর হিসাবটা আরেকবার দেখো। কোন কাজটা আগে হবে: গুণ-ভাগ না যোগ-বিয়োগ?` : `Look at ${w.expression} again. Which comes first: multiplying and dividing, or adding and subtracting?` }
      : { id: id(), role: "tutor", at: now(), checked, text: locale === "bn" ? `পুরোপুরি না। ${num(w.expression, locale)} = ${num(tidy(calc(w.expression)!), locale)}, ${num(tidy(w.claimed!), locale)} নয়।` : `Not quite. ${w.expression} = ${tidy(calc(w.expression)!)}, not ${tidy(w.claimed!)}.` };
  }
  return socratic
    ? { id: id(), role: "tutor", at: now(), text: locale === "bn" ? "আগে নিজে হিসাবটা করো, তারপর উত্তরটা লেখো (যেমন ২ × ৫ = ১০)। আমি মিলিয়ে দেখব।" : "Work it out yourself first, then send your answer (like 2 × 5 = 10). I'll check it." }
    : { id: id(), role: "tutor", at: now(), checked, text: checked.map((k) => `${num(k.expression, locale)} = ${num(k.result, locale)}`).join("\n") };
}

/** The full worked answer, used directly in "Just explain" mode or when the student asks for it after two tries. */
export function fullSolution(ctx: Ctx, locale: Locale): TutorMessage {
  const { question, ground } = ctx;
  if (question) {
    const label = optionLabel(question.answer, question.version);
    const key = question.options[question.answer].text;
    return {
      id: id(),
      role: "tutor",
      at: now(),
      text: locale === "bn" ? `সঠিক উত্তর (${label}) ${key}।\n\n${question.simpler ?? question.explanation}` : `The answer is (${label}) ${key}.\n\n${question.simpler ?? question.explanation}`,
      grounding: [{ kind: "explanation", id: question.id }, ...(question.conceptCardId ? [{ kind: "concept" as const, id: question.conceptCardId }] : [])],
    };
  }
  if (ground) {
    const parts: string[] = [];
    if (ground.concept) parts.push(`**${ground.concept.title[locale]}**\n${ground.concept.body[locale]}${ground.concept.formula ? `\n\n$${ground.concept.formula}$` : ""}`);
    if (ground.question) {
      const q = ground.question;
      parts.push(locale === "bn" ? `বইয়ের মতো একটি প্রশ্ন: ${q.stem}\nউত্তর (${optionLabel(q.answer, q.version)}) ${q.options[q.answer].text}। ${q.explanation}` : `A textbook-style question: ${q.stem}\nAnswer (${optionLabel(q.answer, q.version)}) ${q.options[q.answer].text}. ${q.explanation}`);
    }
    return { id: id(), role: "tutor", at: now(), text: parts.join("\n\n"), grounding: groundingOf(ground) };
  }
  return { id: id(), role: "tutor", at: now(), text: locale === "bn" ? "পুরো সমাধান দিতে হলে প্রশ্নটা পুরোটা লেখো, বা কোন অধ্যায়ের সেটা বলো।" : "To give the full solution I need the whole question, or the chapter it's from." };
}

const groundingOf = (g: Grounding): TutorMessage["grounding"] => [...(g.question ? [{ kind: "question" as const, id: g.question.id }] : []), ...(g.concept ? [{ kind: "concept" as const, id: g.concept.id }] : [])];

/** One tutor turn. `tries` counts the earlier Socratic attempts on the current problem; from the second, the full solution is offered. */
export async function tutorReply(input: { text: string; question?: Question; socratic: boolean; locale: Locale; tries: number; ground: (text: string) => Promise<Grounding | null> }): Promise<{ reply: TutorMessage; ground?: Grounding | null; safety?: SafetyReason }> {
  const { text, question, socratic, locale, tries } = input;

  const safety = safetyCheck(text);
  if (safety) return { reply: refusal(safety, locale), safety };

  const sums = sumsReply(text, socratic, locale);
  if (sums) return { reply: { ...sums, offerSolution: socratic && tries >= 1 } };

  const scripted = TUTOR_SCRIPT.find((s) => s.match.test(text));
  if (scripted) {
    const checked = scripted.sums?.map((s) => ({ expression: s.expression, result: `${tidy(calc(s.expression)!)} ${s.unit}`.trim() }));
    return { reply: { id: id(), role: "tutor", text: (socratic ? scripted.socratic : scripted.direct)[locale], at: now(), grounding: scripted.grounding, checked: socratic ? undefined : checked } };
  }

  if (question) {
    if (!socratic) return { reply: fullSolution({ question }, locale) };
    const lead =
      tries === 0
        ? locale === "bn"
          ? `চলো ধাপে ধাপে ভাবি। প্রশ্নটা আসলে কী জানতে চাইছে, এক লাইনে নিজের ভাষায় বলো তো?\n\nইঙ্গিত: ${question.hint ?? "প্রশ্নের মূল শব্দটি খুঁজে বের করো, তারপর অপশনগুলো একে একে যাচাই করো।"}`
          : `Let's go step by step. In one line, what is the question really asking?\n\nHint: ${question.hint ?? "Find the key word in the question, then test the options one by one."}`
        : locale === "bn"
          ? "ভালো চেষ্টা। এবার অপশনগুলো একটা একটা করে ধরো: কোনটা প্রশ্নের শর্তের সাথে মেলে না, সেটা বাদ দাও। কোনটা প্রথমে বাদ যায়?"
          : "Good try. Now take the options one at a time: rule out any that break the question's condition. Which goes first?";
    return { reply: { id: id(), role: "tutor", text: lead, at: now(), grounding: [{ kind: "question", id: question.id }], offerSolution: tries >= 1 } };
  }

  const ground = await input.ground(text);
  if (!ground) {
    return {
      reply: {
        id: id(),
        role: "tutor",
        at: now(),
        unsure: true,
        text:
          locale === "bn"
            ? "এটা নিয়ে আমি নিশ্চিত নই। আমাদের যাচাই করা প্রশ্ন বা কনসেপ্ট কার্ডে এর সাথে মেলে এমন কিছু পাইনি, তাই আন্দাজে উত্তর দেব না। প্রশ্নটা পুরোটা লেখো বা কোন অধ্যায়ের বলো; না মিললে শিক্ষকের কাছে মিলিয়ে নিও।"
            : "I'm not sure about this one. Nothing in our checked questions or concept cards matches it, so I won't guess. Type the whole question or tell me the chapter; if it still doesn't match, check it with your teacher.",
      },
      ground: null,
    };
  }
  if (!socratic) return { reply: fullSolution({ ground }, locale), ground };
  const idea = ground.concept?.title[locale] ?? ground.topic?.[locale];
  const lead =
    locale === "bn"
      ? `এটা ‘${idea ?? "এই অধ্যায়"}’-এর প্রশ্ন। শুরুতে বলো, এই ধারণাটা নিয়ে তুমি কী জানো? কোন রাশি দেওয়া আছে আর কোনটা বের করতে হবে?`
      : `This is about "${idea ?? "this chapter"}". To start: what do you already know about that idea? What's given, and what do you need to find?`;
  return { reply: { id: id(), role: "tutor", text: lead, at: now(), grounding: groundingOf(ground), offerSolution: tries >= 1 }, ground };
}
