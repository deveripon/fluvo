"use client";

import { useSearchParams } from "next/navigation";
import { DrillPlayer } from "./drill-player";
import type { DrillKind } from "./kinds";

/** Reads ?day= and ?from= on the phone, so each drill kind is one prebuilt page. */
export function DrillRoute({ kind }: { kind: DrillKind }) {
  const sp = useSearchParams();
  return <DrillPlayer kind={kind} dayId={sp.get("day") ?? undefined} source={sp.get("from") ?? undefined} />;
}
