import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { WordsView } from "@/features/vocab/words/words-view";

export const metadata: Metadata = { title: "Words" };

export default function Page() {
  return (
    <Screen width="default">
      <WordsView />
    </Screen>
  );
}
