import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { WordsView } from "@/features/vocab/words/words-view";
import { parseFilter } from "@/features/vocab/words/filters";

export const metadata: Metadata = { title: "Words" };

/** /words?f=learned opens the list on one filter (learned, due, hard, new, mastered…). */
export default async function Page({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f } = await searchParams;
  const filter = parseFilter(f);
  return (
    <Screen width="default">
      <WordsView key={filter} initialFilter={filter} />
    </Screen>
  );
}
