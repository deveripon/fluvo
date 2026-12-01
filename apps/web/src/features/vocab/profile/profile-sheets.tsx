"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/i18n/use-copy";
import { dayKey } from "@/lib/day";
import { cleanProfileText, seedFor, type VocabProfile } from "@/lib/profile";
import { useVocab } from "@/stores/vocab-store";
import { profileCopy } from "./copy";
import { AboutFields, draftOf, TargetPicker, targetFromDraft } from "./profile-fields";

/** Edit the name, picture and work line. The body mounts only while open, so it starts from the saved values. */
export function EditProfileSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const c = useCopy(profileCopy);
  const profile = useVocab((s) => s.profile);
  if (!profile) return null;
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange} title={c.edit}>
      {open && <ProfileForm profile={profile} onDone={() => onOpenChange(false)} />}
    </ResponsiveSheet>
  );
}

function ProfileForm({ profile, onDone }: { profile: VocabProfile; onDone: () => void }) {
  const c = useCopy(profileCopy);
  const update = useVocab((s) => s.updateProfile);
  const [name, setName] = useState(profile.name);
  const [about, setAbout] = useState(profile.about);
  const [shuffle, setShuffle] = useState(0);
  const [tried, setTried] = useState(false);
  const seed = shuffle ? seedFor(name, shuffle) : profile.avatarSeed;
  const text = cleanProfileText(name, about);

  return (
    <form
      className="pb-2"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!text) return;
        update({ ...text, avatarSeed: seed });
        toast.success(c.saved);
        onDone();
      }}
    >
      <AboutFields name={name} about={about} seed={seed} onName={setName} onAbout={setAbout} onShuffle={() => setShuffle((n) => n + 1)} nameError={tried && !text} />
      <div className="mt-6 grid grid-cols-2 gap-2">
        <Button type="button" size="xl" variant="secondary" onClick={onDone}>
          {c.cancel}
        </Button>
        <Button type="submit" size="xl">
          {c.save}
        </Button>
      </div>
    </form>
  );
}

/** Change the target. Words already learned keep counting; the pace starts again from today. */
export function EditTargetSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const c = useCopy(profileCopy);
  const profile = useVocab((s) => s.profile);
  if (!profile) return null;
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange} title={c.editTarget}>
      {open && <TargetForm profile={profile} onDone={() => onOpenChange(false)} />}
    </ResponsiveSheet>
  );
}

function TargetForm({ profile, onDone }: { profile: VocabProfile; onDone: () => void }) {
  const c = useCopy(profileCopy);
  const update = useVocab((s) => s.updateProfile);
  const [today] = useState(() => dayKey());
  const [draft, setDraft] = useState(() => draftOf(profile.target, today));
  const [tried, setTried] = useState(false);
  return (
    <form
      className="pb-2"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        const { target } = targetFromDraft(draft, today);
        if (!target) return;
        update({ target });
        toast.success(c.targetSaved);
        onDone();
      }}
    >
      <TargetPicker draft={draft} onChange={setDraft} today={today} showErrors={tried} />
      <div className="mt-6 grid grid-cols-2 gap-2">
        <Button type="button" size="xl" variant="secondary" onClick={onDone}>
          {c.cancel}
        </Button>
        <Button type="submit" size="xl">
          {c.save}
        </Button>
      </div>
    </form>
  );
}
