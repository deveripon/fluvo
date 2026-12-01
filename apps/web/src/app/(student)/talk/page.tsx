import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { TalkView } from "@/features/vocab/talk/talk-view";

export const metadata: Metadata = { title: "Talk" };

export default function Page() {
  return (
    <Screen width="narrow">
      <TalkView />
    </Screen>
  );
}
