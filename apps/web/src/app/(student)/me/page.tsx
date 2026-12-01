import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { MeView } from "@/features/vocab/me/me-view";

export const metadata: Metadata = { title: "Me" };

export default function Page() {
  return (
    <Screen width="default">
      <MeView />
    </Screen>
  );
}
