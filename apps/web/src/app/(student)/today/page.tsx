import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { TodayView } from "@/features/vocab/today/today-view";

export const metadata: Metadata = { title: "Today" };

export default function Page() {
  return (
    <Screen width="default">
      <TodayView />
    </Screen>
  );
}
