import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { SentencesView } from "@/features/vocab/learn/sentences-view";

export const metadata: Metadata = { title: "Sentences" };

export default function Page() {
  return (
    <Screen>
      <SentencesView />
    </Screen>
  );
}
