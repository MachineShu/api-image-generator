"use client";

import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n";

type HeaderProps = {
  locale: Locale;
  messages: {
    brand: string;
    apiMart: string;
    guiJi: string;
  };
};

export default function Header({ locale, messages }: HeaderProps) {
  const pathname = usePathname();

  function switchLocale(newLocale: Locale) {
    // Replace current locale prefix with new one
    const segments = pathname.split("/");
    segments[1] = newLocale;
    window.location.href = segments.join("/");
  }

  return (
    <header className="site-header">
      <nav className="header-inner">
        <div className="header-left">
          <a href={`/${locale}`} className="header-brand">
            {messages.brand}
          </a>
          <span className="header-divider" />
          <a
            href="https://apimart.ai/"
            target="_blank"
            rel="noopener noreferrer"
            className="header-link"
          >
            {messages.apiMart}
          </a>
          <a
            href="https://api.guijiapi.net/"
            target="_blank"
            rel="noopener noreferrer"
            className="header-link"
          >
            {messages.guiJi}
          </a>
        </div>

        <div className="header-right">
          <select
            className="locale-select"
            value={locale}
            onChange={(e) => switchLocale(e.target.value as Locale)}
          >
            {LOCALES.map((loc) => (
              <option key={loc} value={loc}>
                {LOCALE_LABELS[loc]}
              </option>
            ))}
          </select>
        </div>
      </nav>
    </header>
  );
}
