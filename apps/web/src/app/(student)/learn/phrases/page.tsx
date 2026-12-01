import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { PhrasesView } from "@/features/vocab/grammar/phrases-view";

export const metadata: Metadata = { title: "Work phrases" };

export default function Page() {
  return (
    <Screen>
      <PhrasesView />
    </Screen>
  );
}
