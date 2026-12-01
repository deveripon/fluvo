import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { navigate, toHash } from "../runtime/location";
import { omit } from "./omit";

type Href = string | { pathname?: string; query?: Record<string, string> };

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: Href;
  replace?: boolean;
  scroll?: boolean;
  prefetch?: boolean | null;
  transitionTypes?: string[];
}

function toString(href: Href) {
  if (typeof href === "string") return href;
  const q = href.query ? "?" + new URLSearchParams(href.query).toString() : "";
  return (href.pathname ?? "/") + q;
}

/** next/link for the static build: a real anchor with a hash href, navigated in place. */
const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
  const { href, replace, transitionTypes, onClick, target, ...rest } = omit(props, ["scroll", "prefetch"]);
  const url = toString(href);
  const external = /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//");
  return (
    <a
      ref={ref}
      href={external ? url : toHash(url)}
      target={external ? (target ?? "_blank") : target}
      rel={external ? "noopener noreferrer" : rest.rel}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || external || target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigate(url, { replace, transitionTypes });
      }}
      {...rest}
    />
  );
});

export default Link;
