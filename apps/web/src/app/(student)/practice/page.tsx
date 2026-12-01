import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { PracticeView } from "@/features/vocab/practice/practice-view";

export const metadata: Metadata = { title: "Practice" };

export default function Page() {
  return (
    <Screen>
      <PracticeView />
    </Screen>
  );
}
