/** Where a person's avatar image comes from. The static build swaps this module for an in-browser renderer. */
export function avatarSrc(seed: string) {
  return `/avatar/${encodeURIComponent(seed)}.svg`;
}
