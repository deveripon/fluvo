"use client";

import { useRouter } from "next/navigation";
import { Building2, ChevronsUpDown, GraduationCap, Globe, HeartHandshake, LogOut, PenTool } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/media/user-avatar";
import { useCopy } from "@/i18n/use-copy";
import { useAccount, type DemoRole } from "@/stores/account-store";
import { GUARDIAN, ME } from "@/data/people";
import { TEACHERS } from "@/data/institution";
import { STAFF_ME } from "@/data/studio";
import { shellCopy } from "./copy";

const SURFACES: { role: DemoRole; href: string; icon: typeof GraduationCap; key: "student" | "guardian" | "institution" | "studio"; person: { name: string; seed: string } }[] = [
  { role: "student", href: "/today", icon: GraduationCap, key: "student", person: { name: ME.fullName, seed: ME.avatarSeed } },
  { role: "guardian", href: "/parent", icon: HeartHandshake, key: "guardian", person: { name: GUARDIAN.name, seed: GUARDIAN.avatarSeed } },
  { role: "teacher", href: "/org", icon: Building2, key: "institution", person: { name: TEACHERS[0].name, seed: TEACHERS[0].avatarSeed } },
  { role: "staff", href: "/cms", icon: PenTool, key: "studio", person: { name: STAFF_ME.name, seed: STAFF_ME.avatarSeed } },
];

/** The account card at the foot of the rail. In the prototype it also switches between the four surfaces. */
export function SurfaceSwitcher({ current }: { current: DemoRole }) {
  const c = useCopy(shellCopy);
  const router = useRouter();
  const signIn = useAccount((s) => s.signIn);
  const signOut = useAccount((s) => s.signOut);
  const me = SURFACES.find((s) => s.role === current) ?? SURFACES[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-muted" data-chrome>
        <UserAvatar seed={me.person.seed} name={me.person.name} size="md" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{me.person.name}</span>
          <span className="block truncate text-[12px] text-muted-foreground">{c[me.key]}</span>
        </span>
        <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-72">
        <DropdownMenuLabel className="text-[12px] font-normal text-muted-foreground">{c.demoNote}</DropdownMenuLabel>
        {SURFACES.map((s) => (
          <DropdownMenuItem
            key={s.role}
            onSelect={() => {
              signIn(s.role);
              router.push(s.href);
            }}
            className="gap-3 py-2"
          >
            <UserAvatar seed={s.person.seed} name={s.person.name} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm">{c[s.key]}</span>
              <span className="block truncate text-[12px] text-muted-foreground">{s.person.name}</span>
            </span>
            {s.role === current && <span className="size-2 rounded-full bg-primary" aria-hidden />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/")} className="gap-2">
          <Globe className="size-4" />
          {c.website}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            signOut();
            router.push("/login");
          }}
          className="gap-2"
        >
          <LogOut className="size-4" />
          {c.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
