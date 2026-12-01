"use client";

import { useState } from "react";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import type { Batch, InstitutionRole, Teacher } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserAvatar } from "@/components/media/user-avatar";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { subjectById } from "@/data/subjects";
import { orgCopy } from "./copy";

/** INS-02: teachers and their roles. */
export function PeopleView({ teachers, batches }: { teachers: Teacher[]; batches: Batch[] }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [roles, setRoles] = useState<Record<string, InstitutionRole>>(Object.fromEntries(teachers.map((t) => [t.id, t.role])));
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<InstitutionRole>("teacher");
  const roleLabel = { owner: c.owner, admin: c.admin, teacher: c.teacher };
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">{c.roleHelp}</p>
        <Button size="lg" className="h-10 rounded-xl" onClick={() => setOpen(true)}>
          <UserPlus />
          {c.invite}
        </Button>
      </div>
      <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
        {teachers.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap">
            <UserAvatar seed={t.avatarSeed} name={t.name} size="md" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{t.name}</span>
              <span className="block truncate text-[12.5px] text-muted-foreground">
                {t.subjects.map((s) => bi(subjectById.get(s)?.name)).join(", ")} · {t.batchIds.map((b) => batches.find((x) => x.id === b)?.name).join(", ")}
              </span>
              <span className="num block text-[12px] text-muted-foreground" suppressHydrationWarning>
                {c.lastActive}: {fmt.relative(t.lastActive)}
              </span>
            </span>
            {t.role === "owner" ? (
              <span className="rounded-full bg-marigold-soft px-3 py-1 text-[13px] font-medium text-marigold-ink">{c.owner}</span>
            ) : (
              <Select
                value={roles[t.id]}
                onValueChange={(v) => {
                  setRoles((r) => ({ ...r, [t.id]: v as InstitutionRole }));
                  toast.success(c.roleChanged);
                }}
              >
                <SelectTrigger className="h-9 w-32 rounded-xl" aria-label={c.role}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">{roleLabel.admin}</SelectItem>
                  <SelectItem value="teacher">{roleLabel.teacher}</SelectItem>
                </SelectContent>
              </Select>
            )}
          </li>
        ))}
      </ul>
      <ResponsiveSheet
        open={open}
        onOpenChange={setOpen}
        title={c.invite}
        footer={
          <Button size="xl" className="w-full" onClick={() => { setOpen(false); toast.success(c.inviteSent); }}>
            {c.invite}
          </Button>
        }
      >
        <div className="space-y-3">
          <Input placeholder={c.name} className="h-12 text-base" />
          <Input placeholder="01XXXXXXXXX" inputMode="tel" className="h-12 text-base" aria-label={c.phone} />
          <Segmented value={role} onChange={setRole} options={[{ value: "teacher", label: c.teacher }, { value: "admin", label: c.admin }]} />
        </div>
      </ResponsiveSheet>
    </>
  );
}
