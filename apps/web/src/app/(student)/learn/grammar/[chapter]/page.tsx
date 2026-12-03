import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Screen } from "@/components/shared/screen";
import { ChapterView } from "@/features/vocab/grammar/chapter-view";
import { CHAPTERS, chapterById } from "@/features/vocab/grammar/chapters";

export function generateStaticParams() {
  return CHAPTERS.map((c) => ({ chapter: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const { chapter } = await params;
  return { title: chapterById(chapter)?.title.en ?? "Grammar" };
}

export default async function Page({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  if (!chapterById(chapter)) notFound();
  return (
    <Screen>
      <ChapterView id={chapter} />
    </Screen>
  );
}
