import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DrillRoute } from "@/features/vocab/drill/drill-route";
import { DRILL_KINDS, type DrillKind } from "@/features/vocab/drill/kinds";

export const metadata: Metadata = { title: "Practice" };
export const dynamicParams = false;

export function generateStaticParams() {
  return DRILL_KINDS.map((kind) => ({ kind }));
}

/** /drill/<kind>?day=<id>&from=learned|day|due|hard|sentences */
export default async function DrillPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!(DRILL_KINDS as readonly string[]).includes(kind)) notFound();
  return (
    <Suspense>
      <DrillRoute kind={kind as DrillKind} />
    </Suspense>
  );
}
