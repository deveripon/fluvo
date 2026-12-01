import { useMediaQuery } from "./use-media-query";

const MOBILE_BREAKPOINT = 768;

/** Used by the shadcn sidebar; shares the app's media-query hook. */
export function useIsMobile() {
  return useMediaQuery(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
}
