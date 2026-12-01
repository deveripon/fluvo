import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Screen } from "@/components/shared/screen";
import { DAYS, dayById } from "@/lib/vocab";
import { DayView } from "@/features/vocab/learn/day-view";

export const metadata: Metadata = { title: "Day" };

export function generateStaticParams() {
  return DAYS.map((d) => ({ day: d.id }));
}

export default async function Page({ params }: { params: Promise<{ day: string }> }) {
  const { day } = await params;
  if (!dayById(day)) notFound();
  return (
    <Screen width="default">
      <DayView dayId={day} />
    </Screen>
  );
}
