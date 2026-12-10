"use client";

import { usePathname } from "next/navigation";
import { LOCALES } from "#shared/core";

/** Globe button with the current language; links keep the same page in the other language. */
export function LangMenu({ locales, label }: { locales: readonly string[]; label: string }) {
  const pathname = usePathname() ?? "/";
  const parts = pathname.split("/").filter(Boolean);
  const current = parts[0] && locales.includes(parts[0]) ? parts[0] : "en";
  const sub = (current === "en" ? parts : parts.slice(1)).join("/");
  const href = (code: string) => `${code === "en" ? "" : `/${code}`}/${sub ? `${sub}/` : ""}`;
  const meta = (code: string) => LOCALES.find((l) => l.code === code);
  return (
    <details className="dc-pop">
      <summary className="dc-head-btn" aria-label={`${label}: ${meta(current)?.nativeName ?? current}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
        </svg>
        <span>{meta(current)?.nativeName ?? current}</span>
      </summary>
      <ul className="dc-pop-panel">
        {["en", ...locales.filter((l) => l !== "en")].map((code) => (
          <li key={code}>
            <a href={href(code)} hrefLang={meta(code)?.bcp47 ?? code} lang={meta(code)?.bcp47} aria-current={code === current ? "true" : undefined}>
              {meta(code)?.nativeName ?? code}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
