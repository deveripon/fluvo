import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Screen } from "@/components/shared/screen";
import { TENSES, tenseById } from "@/lib/grammar";
import { TenseView } from "@/features/vocab/grammar/tense-view";

export const metadata: Metadata = { title: "Tense" };

export function generateStaticParams() {
  return TENSES.map((t) => ({ tense: t.id }));
}

export default async function Page({ params }: { params: Promise<{ tense: string }> }) {
  const { tense } = await params;
  if (!tenseById(tense)) notFound();
  return (
    <Screen>
      <TenseView tenseId={tense} />
    </Screen>
  );
}
