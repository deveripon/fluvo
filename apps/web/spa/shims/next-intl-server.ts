import { createTranslator } from "use-intl";
import { MESSAGES } from "./next-intl";
import { currentLocale } from "./locale";

/** next-intl/server for the static build. */
export async function getLocale() {
  return currentLocale();
}

export async function getMessages() {
  return MESSAGES[currentLocale()];
}

export async function getTranslations(namespace?: string) {
  const locale = currentLocale();
  return createTranslator({ locale, messages: MESSAGES[locale], namespace: namespace as never });
}

export function getRequestConfig<T>(fn: T) {
  return fn;
}
