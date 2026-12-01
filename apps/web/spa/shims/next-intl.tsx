import { IntlProvider, useLocale as useIntlLocale, useTranslations } from "use-intl";
import bn from "../../messages/bn.json";
import en from "../../messages/en.json";
import { useCurrentLocale } from "./locale";

export const MESSAGES = { bn, en } as const;

/** next-intl's client provider for the static build: same messages, locale from local storage. */
export function NextIntlClientProvider({ children }: { children: React.ReactNode }) {
  const locale = useCurrentLocale();
  return (
    <IntlProvider locale={locale} messages={MESSAGES[locale]} timeZone="Asia/Dhaka">
      {children}
    </IntlProvider>
  );
}

export const useLocale = useIntlLocale;
export { useTranslations };
