import { getRequestConfig } from "next-intl/server";
import { defaultLocale } from "./config";

/**
 * Server-side copy (page titles, the offline page) is built once in the default language. The
 * request config reads no cookies, because that would make every page render per request; the
 * phone's own language applies on the client (see client-prefs.ts).
 */
export default getRequestConfig(async () => ({
  locale: defaultLocale,
  timeZone: "Asia/Dhaka",
  messages: (await import(`../../messages/${defaultLocale}.json`)).default,
}));
