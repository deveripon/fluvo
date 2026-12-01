import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { TensesView } from "@/features/vocab/grammar/tenses-view";

export const metadata: Metadata = { title: "Tenses" };

export default function Page() {
  return (
    <Screen>
      <TensesView />
    </Screen>
  );
}
