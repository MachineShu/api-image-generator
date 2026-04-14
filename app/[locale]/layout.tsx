import type { Metadata } from "next";
import type { ReactNode } from "react";

import { isValidLocale, getMessages, DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

import Header from "@/app/components/Header";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const msg = getMessages(locale);

  return {
    title: msg.hero.title,
    description: msg.hero.description,
  };
}

export function generateStaticParams() {
  return [{ locale: "zh" }, { locale: "en" }, { locale: "ru" }];
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const msg = getMessages(locale);

  return (
    <>
      <Header locale={locale} messages={msg.header} />
      {children}
    </>
  );
}
