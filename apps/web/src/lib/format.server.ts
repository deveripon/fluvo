import "server-only";
import { getPrefs } from "@/i18n/prefs";
import { createFormatter, type Formatter } from "./format";

export async function getFormat(): Promise<Formatter> {
  const { locale, prefs } = await getPrefs();
  return createFormatter(locale, prefs.digits);
}
