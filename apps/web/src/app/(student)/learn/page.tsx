import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { LearnView } from "@/features/vocab/learn/learn-view";

export const metadata: Metadata = { title: "Learn" };

export default function Page() {
  return (
    <Screen width="default">
      <LearnView />
    </Screen>
  );
}
