import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { getLocation, navigate, refresh, subscribe } from "../runtime/location";

/** next/navigation for the static build: same hook names, backed by the hash location. */

export const ParamsContext = createContext<Record<string, string | string[]>>({});

type NavigateOptions = { scroll?: boolean; transitionTypes?: string[] };

const router = {
  push: (href: string, opts?: NavigateOptions) => navigate(href, { transitionTypes: opts?.transitionTypes }),
  replace: (href: string, opts?: NavigateOptions) => navigate(href, { replace: true, transitionTypes: opts?.transitionTypes }),
  back: () => history.back(),
  forward: () => history.forward(),
  refresh: () => refresh(),
  prefetch: () => undefined,
};

export function useRouter() {
  return router;
}

export function useLocationState() {
  return useSyncExternalStore(subscribe, getLocation, getLocation);
}

export function usePathname() {
  return useLocationState().pathname;
}

export function useSearchParams() {
  const { search } = useLocationState();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function useParams<T extends Record<string, string | string[]>>() {
  return useContext(ParamsContext) as T;
}

export function useSelectedLayoutSegment() {
  return usePathname().split("/")[1] ?? null;
}

/** Thrown by notFound(); the router renders the not-found page instead. */
export class NotFoundSignal extends Error {
  digest = "NEXT_NOT_FOUND";
}

/** Thrown by redirect(); the router replaces the URL. */
export class RedirectSignal extends Error {
  digest = "NEXT_REDIRECT";
  constructor(public readonly href: string) {
    super(`Redirect to ${href}`);
  }
}

export function notFound(): never {
  throw new NotFoundSignal("Not found");
}

export function redirect(href: string): never {
  throw new RedirectSignal(href);
}

export const permanentRedirect = redirect;

export enum RedirectType {
  push = "push",
  replace = "replace",
}
