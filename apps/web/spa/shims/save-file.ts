import { saveFile as saveWithLink } from "../../src/lib/save-file";

/**
 * File saves for the static build. Inside the claude.ai artifact viewer a page cannot start a
 * download itself, so saves go through the viewer's "downloads" capability, which asks the
 * viewer to confirm. Anywhere else (the build hosted on a plain server) a normal link is used.
 */
type Downloads = { save(request: { filename: string; data: Blob }): Promise<{ status: "saved" | "delivered" }> };
type Host = { use(name: "downloads"): Promise<Downloads | null> };

const host = typeof window === "undefined" ? undefined : (window as unknown as { claude?: Host }).claude;
// Asked once at start-up; use() never prompts, so the answer is ready before the first click.
const downloads: Promise<Downloads | null> = host?.use ? host.use("downloads").catch(() => null) : Promise.resolve(null);

export async function saveFile(data: Blob, filename: string): Promise<"saved" | "declined"> {
  if (!host?.use) return saveWithLink(data, filename);
  const d = await downloads;
  if (!d) return saveWithLink(data, filename);
  try {
    await d.save({ filename, data });
    return "saved";
  } catch {
    // Declined, rate limited or unavailable in this view: nothing was saved.
    return "declined";
  }
}
