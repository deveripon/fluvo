import type { Metadata } from "next";
import { Screen } from "@/components/shared/screen";
import { GrammarHome } from "@/features/vocab/grammar/grammar-home";

export const metadata: Metadata = { title: "Grammar" };

/** The Grammar tab of Learn: every chapter in order (Ripon, 24 Dec 2026). */
export default function Page() {
  return (
    <Screen width="default">
      <GrammarHome />
    </Screen>
  );
}
