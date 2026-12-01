import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { IdiomsView } from "@/features/vocab/grammar/idioms-view";

export const metadata: Metadata = { title: "Idioms" };

export default function Page() {
  return (
    <Screen>
      <IdiomsView />
    </Screen>
  );
}
