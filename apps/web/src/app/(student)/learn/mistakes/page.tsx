import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { MistakesView } from "@/features/vocab/grammar/mistakes-view";

export const metadata: Metadata = { title: "Common mistakes" };

export default function Page() {
  return (
    <Screen>
      <MistakesView />
    </Screen>
  );
}
