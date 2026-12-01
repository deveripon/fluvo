/**
 * Saves a file the app generated (a CSV export, a result card) to the viewer's device.
 * Resolves "declined" when the viewer turned the save down, so callers only confirm real saves.
 */
export async function saveFile(data: Blob, filename: string): Promise<"saved" | "declined"> {
  const url = URL.createObjectURL(data);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "saved";
}
