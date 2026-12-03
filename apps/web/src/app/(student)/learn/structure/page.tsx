import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { StructureView } from "@/features/vocab/grammar/structure-view";

export const metadata: Metadata = { title: "Sentence structure" };

export default function Page() {
  return (
    <Screen>
      <StructureView />
    </Screen>
  );
}
