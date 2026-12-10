"use client";

import { useEffect, useState } from "react";
import { todayYmd } from "../../lib/datetools/dates";
import { longDate } from "../../lib/datetools/countdown";

/** "Today" strip on the home page: Gregorian date and the estimated Hijri date (Umm al-Qura). */
export function TodayStrip({ hijriHref }: { hijriHref: string }) {
  const [text, setText] = useState<{ greg: string; hijri: string } | null>(null);
  useEffect(() => {
    let alive = true;
    const t = todayYmd(new Date());
    void import("../../lib/datetools/hijri").then((h) => {
      if (!alive) return;
      const r = h.toHijriDetailed(t);
      setText({ greg: longDate(t), hijri: `${r.hijri.d} ${h.HIJRI_MONTHS[r.hijri.m - 1]} ${r.hijri.y} AH` });
    });
    return () => {
      alive = false;
    };
  }, []);
  return (
    <p className="dc-today">
      <strong>Today</strong>
      <span>{text ? text.greg : " "}</span>
      <span>
        {text ? (
          <>
            {text.hijri} <small>(Umm al-Qura, may differ by a day with local moon sighting)</small>
          </>
        ) : (
          " "
        )}
      </span>
      <a href={hijriHref}>Hijri converter</a>
    </p>
  );
}
