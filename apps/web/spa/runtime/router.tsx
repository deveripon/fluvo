import { addTransitionType, Component, createElement, Fragment, isValidElement, startTransition, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ErrorInfo, type ReactNode } from "react";
import type { Metadata } from "next";
import NotFoundPage from "@/app/not-found";
import ErrorPage from "@/app/error";
import { MESSAGES } from "../shims/next-intl";
import { currentLocale } from "../shims/locale";
import { NotFoundSignal, ParamsContext, RedirectSignal } from "../shims/next-navigation";
import { getLocation, isAppHref, navigate, refresh, subscribe, type SpaLocation } from "./location";

/**
 * A small App Router for the static build. It matches the hash path against the pages in
 * src/app, wraps the page in its layouts, and runs the server components (async functions)
 * in the browser before handing the tree to React, so every page renders exactly as it does
 * on the Next.js server.
 */

export type Segment = { kind: "static"; value: string } | { kind: "dynamic" | "catchall" | "optional"; name: string };

type Props = { params: Promise<Record<string, string | string[]>>; searchParams: Promise<Record<string, string | string[]>> };

/* eslint-disable @typescript-eslint/no-explicit-any -- each page types its own params (PageProps<"/x/[id]">). */
export interface RouteDef {
  pattern: string;
  segments: Segment[];
  page: {
    default: (props: any) => any;
    generateMetadata?: (props: any) => Promise<Metadata> | Metadata;
    metadata?: Metadata;
  };
  layouts: ((props: any) => any)[];
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function matchOne(route: RouteDef, parts: string[]) {
  const params: Record<string, string | string[]> = {};
  const rank: number[] = [];
  let i = 0;
  for (const seg of route.segments) {
    if (seg.kind === "static") {
      if (parts[i] !== seg.value) return null;
      rank.push(3);
      i += 1;
    } else if (seg.kind === "dynamic") {
      if (parts[i] === undefined) return null;
      params[seg.name] = parts[i];
      rank.push(2);
      i += 1;
    } else if (seg.kind === "catchall") {
      if (i >= parts.length) return null;
      params[seg.name] = parts.slice(i);
      rank.push(1);
      i = parts.length;
    } else {
      if (i < parts.length) params[seg.name] = parts.slice(i);
      rank.push(0);
      i = parts.length;
    }
  }
  return i === parts.length ? { route, params, rank } : null;
}

const better = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? -1;
    const y = b[i] ?? -1;
    if (x !== y) return x > y;
  }
  return false;
};

export function match(routes: RouteDef[], pathname: string) {
  const parts = pathname.split("/").filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  let best: ReturnType<typeof matchOne> = null;
  for (const r of routes) {
    const m = matchOne(r, parts);
    if (m && (!best || better(m.rank, best.rank))) best = m;
  }
  return best;
}

const isAsync = (fn: unknown) => typeof fn === "function" && fn.constructor?.name === "AsyncFunction";

/** Runs async server components found anywhere in the element tree (children or element props). */
export async function resolveServerTree(node: ReactNode): Promise<ReactNode> {
  if (Array.isArray(node)) return Promise.all(node.map(resolveServerTree));
  if (!isValidElement(node)) return node;
  const el = node as React.ReactElement<Record<string, unknown>>;
  if (isAsync(el.type)) {
    const rendered = await (el.type as (p: unknown) => Promise<ReactNode>)(el.props);
    return resolveServerTree(rendered);
  }
  let changed = false;
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(el.props)) {
    if (key === "children" || isValidElement(value) || (Array.isArray(value) && value.some(isValidElement))) {
      const resolved = await resolveServerTree(value as ReactNode);
      next[key] = resolved;
      if (resolved !== value) changed = true;
    } else next[key] = value;
  }
  if (!changed) return el;
  return createElement(el.type as ComponentType, { ...next, key: el.key ?? undefined });
}

function searchToObject(search: string) {
  const out: Record<string, string | string[]> = {};
  new URLSearchParams(search).forEach((value, key) => {
    const prev = out[key];
    out[key] = prev === undefined ? value : Array.isArray(prev) ? [...prev, value] : [prev, value];
  });
  return out;
}

function titleOf(meta: Metadata | null | undefined) {
  const brand = MESSAGES[currentLocale()].brand;
  const t = meta?.title;
  if (!t) return brand.title;
  if (typeof t === "string") return `${t} · ${brand.name}`;
  if ("absolute" in t && t.absolute) return t.absolute;
  if ("default" in t && t.default) return `${t.default} · ${brand.name}`;
  return brand.title;
}

type Rendered = { key: string; element: ReactNode; title: string };

async function load(routes: RouteDef[], loc: SpaLocation): Promise<Rendered | null> {
  const key = loc.pathname + loc.search;
  const m = match(routes, loc.pathname);
  const notFound = async () => ({ key, element: await resolveServerTree(createElement(NotFoundPage)), title: titleOf(undefined) });
  if (!m) return notFound();
  const props: Props = { params: Promise.resolve(m.params), searchParams: Promise.resolve(searchToObject(loc.search)) };
  try {
    let tree: ReactNode = createElement(Fragment, { key }, createElement(m.route.page.default, props));
    for (const Layout of [...m.route.layouts].reverse()) tree = createElement(Layout, { params: props.params }, tree);
    const [element, meta] = await Promise.all([
      resolveServerTree(createElement(ParamsContext.Provider, { value: m.params }, tree)),
      m.route.page.generateMetadata ? Promise.resolve(m.route.page.generateMetadata(props)).catch(() => undefined) : m.route.page.metadata,
    ]);
    return { key, element, title: titleOf(meta) };
  } catch (error) {
    if (error instanceof RedirectSignal) {
      navigate(error.href, { replace: true });
      return null;
    }
    if (error instanceof NotFoundSignal) return notFound();
    console.error(error);
    return { key, element: createElement(ErrorPage, { error: error as Error, retry: refresh }), title: titleOf(undefined) };
  }
}

/** Catches render errors in client components so one broken screen never blanks the app. */
class Boundary extends Component<{ resetKey: string; children?: ReactNode }, { error: Error | null; key: string }> {
  state = { error: null as Error | null, key: this.props.resetKey };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  static getDerivedStateFromProps(props: { resetKey: string }, state: { key: string }) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null;
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    // A client page that calls redirect() while rendering (the root page does) moves on instead of
    // showing the error screen; the new location resets this boundary.
    if (error instanceof RedirectSignal) {
      navigate(error.href, { replace: true });
      return;
    }
    console.error(error, info.componentStack);
  }
  render() {
    if (this.state.error instanceof RedirectSignal) return null;
    if (this.state.error) return createElement(ErrorPage, { error: this.state.error, retry: () => this.setState({ error: null }) });
    return this.props.children;
  }
}

export function RouterView({ routes, fallback }: { routes: RouteDef[]; fallback: ReactNode }) {
  const loc = useSyncExternalStore(subscribe, getLocation, getLocation);
  const [rendered, setRendered] = useState<Rendered | null>(null);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    load(routes, loc).then((next) => {
      if (cancelled || !next) return;
      document.title = next.title;
      startTransition(() => {
        for (const t of loc.transitionTypes) addTransitionType(t);
        setRendered(next);
      });
    });
    return () => {
      cancelled = true;
    };
  }, [routes, loc]);

  // New screens start at the top, like a page load; a refresh of the same screen keeps its place.
  useLayoutEffect(() => {
    if (!rendered) return;
    const path = rendered.key.split("?")[0];
    if (lastPath.current !== null && lastPath.current !== path) window.scrollTo(0, 0);
    lastPath.current = path;
  }, [rendered]);

  // Plain anchors with app paths ("/today") navigate inside the app too.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      const href = a?.getAttribute("href");
      if (!a || !href || a.target || !isAppHref(href)) return;
      e.preventDefault();
      navigate(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!rendered) return fallback;
  return createElement(Boundary, { resetKey: rendered.key }, rendered.element);
}
