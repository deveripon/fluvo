import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudyPlayer } from "@/features/vocab/study/study-player";
import { STUDY_MODES, type StudyMode } from "@/features/vocab/study/modes";

export const metadata: Metadata = { title: "Study" };

export function generateStaticParams() {
  return STUDY_MODES.map((mode) => ({ mode }));
}

/** /study/new?day=…, /study/review, /study/hard, /study/day?day=…, /study/quick, /study/verbs, /study/word?id=… */
export default async function StudyPage({ params, searchParams }: { params: Promise<{ mode: string }>; searchParams: Promise<{ day?: string; id?: string }> }) {
  const { mode } = await params;
  const sp = await searchParams;
  if (!(STUDY_MODES as readonly string[]).includes(mode)) notFound();
  return <StudyPlayer mode={mode as StudyMode} dayId={sp.day} wordId={sp.id} />;
}
