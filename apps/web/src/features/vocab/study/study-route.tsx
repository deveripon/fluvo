"use client";

import { useSearchParams } from "next/navigation";
import type { StudyMode } from "./modes";
import { StudyPlayer } from "./study-player";

/** Reads ?day= and ?id= on the phone, so each study mode is one prebuilt page. */
export function StudyRoute({ mode }: { mode: StudyMode }) {
  const sp = useSearchParams();
  return <StudyPlayer mode={mode} dayId={sp.get("day") ?? undefined} wordId={sp.get("id") ?? undefined} />;
}
