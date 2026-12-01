import type { Metadata } from "next";
import { Suspense } from "react";
import { SetupView } from "@/features/vocab/profile/setup-view";

export const metadata: Metadata = { title: "Welcome" };

/** /welcome?next=<path>: the first-run setup. The student shell sends people here until it is done. */
export default function WelcomePage() {
  return (
    <Suspense fallback={null}>
      <SetupView />
    </Suspense>
  );
}
