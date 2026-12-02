"use client";

import { useSearchParams } from "next/navigation";
import { parseFilter } from "./filters";
import { WordsView } from "./words-view";

/** Reads ?f= on the phone, so /words is one prebuilt page for every filter. */
export function WordsRoute() {
  const filter = parseFilter(useSearchParams().get("f") ?? undefined);
  return <WordsView key={filter} initialFilter={filter} />;
}
