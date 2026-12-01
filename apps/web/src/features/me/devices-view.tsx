"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Laptop, Smartphone } from "lucide-react";
import type { Device } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { MAX_DEVICES } from "@/data/account";
import { accountCopy } from "./account-copy";

const noop = () => () => {};

/** A plain name for the browser in hand, from its user agent. */
function describe(ua: string): { label: string; kind: Device["kind"] } {
  if (!ua) return { label: "", kind: "android" };
  const os = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  const browser = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return { label: [browser, os].filter(Boolean).join(" · "), kind: os === "Android" ? "android" : os === "iOS" ? "ios" : "desktop" };
}

/** ACC-04: see and sign out of devices; at most three stay signed in. */
export function DevicesView({ devices }: { devices: Device[] }) {
  const c = useCopy(accountCopy);
  const { fmt } = usePrefs();
  const revoked = useAccount((s) => s.revokedDevices);
  const revoke = useAccount((s) => s.revokeDevice);
  const ua = useSyncExternalStore(noop, () => navigator.userAgent, () => "");
  const here = describe(ua);
  const others = devices.filter((d) => !d.current && !revoked.includes(d.id));
  const total = others.length + 1;
  return (
    <>
      <p className="num mb-3 text-[13.5px] font-medium text-muted-foreground">{fill(c.devicesCount, { n: fmt.num(Math.min(total, 9)) })}</p>
      {total > MAX_DEVICES && <p className="mb-3 rounded-2xl bg-marigold-soft p-3.5 text-[14px] text-marigold-ink">{fill(c.devicesOver, { n: fmt.num(total) })}</p>}
      <ListGroup footer={c.devicesNote}>
        <ListRow
          leading={<IconTile>{here.kind === "desktop" ? <Laptop /> : <Smartphone />}</IconTile>}
          title={
            <span className="flex items-center gap-2">
              {c.thisBrowser}
              <Pill tone="brand">{c.thisDevice}</Pill>
            </span>
          }
          subtitle={here.label ? `${here.label} · ${fill(c.lastActive, { t: c.justNow })}` : fill(c.lastActive, { t: c.justNow })}
        />
        {others.map((d) => (
          <ListRow
            key={d.id}
            leading={<IconTile>{d.kind === "desktop" ? <Laptop /> : <Smartphone />}</IconTile>}
            title={d.label}
            subtitle={
              <span suppressHydrationWarning>
                {d.browser} · {d.city} · {fill(c.lastActive, { t: fmt.relative(d.lastActive) })}
              </span>
            }
            trailing={
              <Button
                size="lg"
                variant="destructive"
                className="rounded-xl"
                onClick={() => {
                  revoke(d.id);
                  toast.success(fill(c.signedOut, { d: d.label }));
                }}
              >
                {c.signOutDevice}
              </Button>
            }
          />
        ))}
      </ListGroup>
    </>
  );
}
