import { createAvatar } from "@dicebear/core";
import * as notionists from "@dicebear/notionists";
import { AVATAR_OPTIONS } from "@/lib/avatar-options";

/**
 * Notionists avatars rendered on our server so phones don't download the avatar library.
 * The SVG never changes for a seed, so it is cached for a year.
 */
export async function GET(_req: Request, ctx: RouteContext<"/avatar/[seed]">) {
  const { seed: raw } = await ctx.params;
  const seed = decodeURIComponent(raw).replace(/\.svg$/, "").slice(0, 80);
  const svg = createAvatar(notionists, { seed, ...AVATAR_OPTIONS }).toString();
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
