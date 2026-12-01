import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { VerbsView } from "@/features/vocab/grammar/verbs-view";

export const metadata: Metadata = { title: "Irregular verbs" };

export default function Page() {
  return (
    <Screen>
      <VerbsView />
    </Screen>
  );
}
