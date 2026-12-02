import type { Metadata } from "next";
import { Suspense } from "react";
import { Screen } from "@/components/shared/screen";
import { WordsRoute } from "@/features/vocab/words/words-route";

export const metadata: Metadata = { title: "Words" };

/** /words?f=learned opens the list on one filter (learned, due, hard, new, mastered…), read on the phone. */
export default function Page() {
  return (
    <Screen width="default">
      <Suspense>
        <WordsRoute />
      </Suspense>
    </Screen>
  );
}
