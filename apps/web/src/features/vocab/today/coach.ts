import type { todayCopy } from "./copy";
import type { TodayData } from "./use-today";

type Key = keyof typeof todayCopy;

export interface CoachNote {
  title: Key;
  body: Key;
  /** Values for the {placeholders} in title and body; `t` names the session whose time is shown. */
  vars: { n?: number; h?: number; day?: string; t?: "morning" | "evening" };
  actions: { href: string; label: Key }[];
  next?: Key;
}

const TIPS: Key[] = ["tip1", "tip2", "tip3", "tip4", "tip5"];

/** One tip per Dhaka day, the same all day long. */
function tipOf(today: string): Key {
  const n = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86_400_000);
  return TIPS[n % TIPS.length];
}

/**
 * The coach note follows the two practice slots: before noon it points at the new words, from two
 * hours before the evening session at the review and the hard words, and in between it gives a
 * short tip. Session times come from the learner's profile. Pure, so it can be read in render.
 */
export function buildCoach(d: TodayData): CoachNote {
  const latest = d.latest;
  if (d.hour < 12) {
    if (latest && latest.left + latest.sentencesLeft > 0) {
      return { title: "coachMorningTitle", body: "coachMorningBody", vars: { n: latest.left }, actions: [{ href: `/study/new?day=${latest.id}`, label: "newCta" }] };
    }
    return { title: "coachMorningDoneTitle", body: "coachMorningDoneBody", vars: { t: "evening" }, actions: latest ? [{ href: `/study/day?day=${latest.id}`, label: "practiseAgain" }] : [] };
  }
  if (d.hour >= d.eveningFrom) {
    if (d.due > 0) {
      const actions: CoachNote["actions"] = [{ href: "/study/review", label: "reviewCta" }];
      if (d.hard > 0) actions.push({ href: "/study/hard", label: "hard" });
      return { title: "coachEveningTitle", body: "coachEveningBody", vars: { n: d.due, h: d.hard }, actions };
    }
    if (d.hard > 0) return { title: "coachEveningClearTitle", body: "coachEveningClearBody", vars: { h: d.hard }, actions: [{ href: "/study/hard", label: "hard" }] };
    return { title: "coachEveningRestTitle", body: "coachEveningRestBody", vars: { t: "morning" }, actions: [{ href: "/quiz/tense", label: "games" }] };
  }
  return { title: "coachTipTitle", body: tipOf(d.today), vars: { t: "evening" }, actions: [{ href: "/study/quick", label: "quick" }], next: "coachNextSession" };
}
