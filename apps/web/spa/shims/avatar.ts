import { createAvatar } from "@dicebear/core";
import * as notionists from "@dicebear/notionists";
import { AVATAR_OPTIONS } from "@/lib/avatar-options";



const cache = new Map<string, string>();

/** The static build has no server, so Notionists avatars are drawn in the browser and cached. */
export function avatarSrc(seed: string) {
  let uri = cache.get(seed);
  if (!uri) {
    uri = createAvatar(notionists, { seed, ...AVATAR_OPTIONS }).toDataUri();
    cache.set(seed, uri);
  }
  return uri;
}
