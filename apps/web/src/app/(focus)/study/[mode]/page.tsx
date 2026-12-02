import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StudyRoute } from "@/features/vocab/study/study-route";
import { STUDY_MODES, type StudyMode } from "@/features/vocab/study/modes";

export const metadata: Metadata = { title: "Study" };
export const dynamicParams = false;

export function generateStaticParams() {
  return STUDY_MODES.map((mode) => ({ mode }));
}

/** /study/new?day=…, /study/review, /study/hard, /study/day?day=…, /study/quick, /study/verbs, /study/word?id=… */
export default async function StudyPage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (!(STUDY_MODES as readonly string[]).includes(mode)) notFound();
  return (
    <Suspense>
      <StudyRoute mode={mode as StudyMode} />
    </Suspense>
  );
}
