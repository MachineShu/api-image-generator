import zhMessages from "@/messages/home/zh.json";
import enMessages from "@/messages/home/en.json";
import ruMessages from "@/messages/home/ru.json";

export const LOCALES = ["zh", "en", "ru"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "zh";

export const LOCALE_LABELS: Record<Locale, string> = {
  zh: "中文",
  en: "English",
  ru: "Русский",
};

const messagesMap: Record<Locale, typeof zhMessages> = {
  zh: zhMessages,
  en: enMessages,
  ru: ruMessages,
};

export function isValidLocale(value: string): value is Locale {
  return LOCALES.includes(value as Locale);
}

export function getMessages(locale: Locale) {
  return messagesMap[locale] ?? messagesMap[DEFAULT_LOCALE];
}

/**
 * Simple template interpolation: replaces {key} with values.
 * e.g. t("Hello {name}", { name: "World" }) => "Hello World"
 */
export function t(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    return vars[key] !== undefined ? String(vars[key]) : `{${key}}`;
  });
}
