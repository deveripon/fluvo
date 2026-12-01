import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DrillPlayer } from "@/features/vocab/drill/drill-player";
import { DRILL_KINDS, type DrillKind } from "@/features/vocab/drill/kinds";

export const metadata: Metadata = { title: "Practice" };

export function generateStaticParams() {
  return DRILL_KINDS.map((kind) => ({ kind }));
}

/** /drill/<kind>?day=<id>&from=learned|day|due|hard|sentences */
export default async function DrillPage({ params, searchParams }: { params: Promise<{ kind: string }>; searchParams: Promise<{ day?: string; from?: string }> }) {
  const { kind } = await params;
  const sp = await searchParams;
  if (!(DRILL_KINDS as readonly string[]).includes(kind)) notFound();
  return <DrillPlayer kind={kind as DrillKind} dayId={sp.day} source={sp.from} />;
}
