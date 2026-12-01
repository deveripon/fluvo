import Link from "next/link";
import type { ComponentProps } from "react";

type LinkProps = ComponentProps<typeof Link>;

/** Deeper into the app: the new screen slides in from the right. */
export function ForwardLink(props: LinkProps) {
  return <Link transitionTypes={["nav-forward"]} {...props} />;
}

/** Up a level: the screen slides back. */
export function BackLink(props: LinkProps) {
  return <Link transitionTypes={["nav-back"]} {...props} />;
}

/** Sideways between tabs: a quick crossfade. */
export function TabLink(props: LinkProps) {
  return <Link transitionTypes={["tab-swap"]} {...props} />;
}
