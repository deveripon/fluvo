let seq = 0;

/** A process-unique id for client-side drafts (a message, an upload) until the server assigns one. */
export function localId(prefix: string) {
  seq += 1;
  return `${prefix}-${seq}-${Math.floor(performance.timeOrigin + performance.now()).toString(36)}`;
}
