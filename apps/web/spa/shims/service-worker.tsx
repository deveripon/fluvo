/** Service workers cannot run inside a shared link, so the static build skips registration. */
export function ServiceWorker() {
  return null;
}
