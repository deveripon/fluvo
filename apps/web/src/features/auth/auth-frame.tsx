import Image from "next/image";
import { Check } from "lucide-react";
import { Wordmark } from "@/components/brand/logo";
import { TabLink } from "@/components/shared/nav-link";
import { LanguageToggle } from "@/components/app/prefs-controls";
import { SUBJECTS } from "@/data/subjects";

const SHELF = ["c910-physics", "c910-chemistry", "c910-biology", "c910-math", "c910-higher-math", "c910-ict", "c8-science", "c910-bangla-1", "c910-english-2"]
  .map((id) => SUBJECTS.find((s) => s.id === id)!)
  .filter((s) => s?.cover);

/** Sign-in and onboarding frame: a shelf of real NCTB books beside the form on desktop. */
export function AuthFrame({ children, pitch }: { children: React.ReactNode; pitch: string[] }) {
  return (
    <div data-app-shell className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden bg-graphite p-10 text-background lg:flex lg:flex-col">
        <Wordmark className="[&_span:last-child]:text-background" />
        <div className="relative mt-10 flex-1">
          <div className="absolute inset-x-0 top-0 grid grid-cols-3 gap-5 [transform:rotate(-8deg)_translateY(-2rem)]">
            {SHELF.map((s, i) => (
              <div key={s.id} className="relative aspect-[52/68] overflow-hidden rounded-[4px_10px_10px_4px] shadow-[0_18px_40px_-12px_rgba(0,0,0,.6)]" style={{ transform: `translateY(${(i % 3) * 22}px)` }}>
                <Image src={s.cover!} alt="" fill sizes="200px" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
        <ul className="relative mt-6 space-y-3 rounded-3xl bg-graphite/95 p-6 text-[15px]">
          {pitch.map((p) => (
            <li key={p} className="flex gap-3">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary">
                <Check className="size-3.5 text-primary-foreground" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </aside>
      <main className="flex min-h-dvh flex-col px-5 pt-safe pb-safe sm:px-10">
        <div className="flex h-16 items-center justify-between">
          <TabLink href="/" className="lg:invisible" aria-label="PLUS-MCQ">
            <Wordmark />
          </TabLink>
          <LanguageToggle compact />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">{children}</div>
      </main>
    </div>
  );
}
