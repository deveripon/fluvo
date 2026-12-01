"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCopy } from "@/i18n/use-copy";
import { siteCopy } from "./copy";

export function AmbassadorForm() {
  const c = useCopy(siteCopy);
  const [done, setDone] = useState(false);
  return done ? (
    <p className="rounded-2xl bg-brand-soft p-4 text-brand-ink">{c.ambApplied}</p>
  ) : (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
        toast.success(c.ambApplied);
      }}
    >
      <Input required placeholder={c.ambName} className="h-12 text-base" />
      <Input required placeholder={c.ambSchool} className="h-12 text-base" />
      <Input required placeholder={c.ambClass} inputMode="numeric" className="h-12 text-base" />
      <Button type="submit" size="xl" className="w-full">
        {c.ambApply}
      </Button>
    </form>
  );
}

export function PartnerForm() {
  const c = useCopy(siteCopy);
  const [done, setDone] = useState(false);
  return done ? (
    <p className="rounded-2xl bg-brand-soft p-4 text-brand-ink">{c.partApplied}</p>
  ) : (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
        toast.success(c.partApplied);
      }}
    >
      <Input required placeholder={c.partCentre} className="h-12 text-base" />
      <Input required placeholder={c.partPhone} inputMode="tel" className="h-12 text-base" />
      <Button type="submit" size="xl" className="w-full">
        {c.partApply}
      </Button>
    </form>
  );
}
