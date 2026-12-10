import type { Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { pageMetadata } from "#shared/seo";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "hijri-gregorian-date-converter";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Choose your calendar and moon-sighting offset",
    text: "Keep Umm al-Qura for Saudi/international schedules, or select a −1 day adjustment if you follow Ruet-e-Hilal moon sightings in Pakistan or South Asia.",
  },
  {
    title: "Convert Gregorian or Hijri dates",
    text: "Pick any Gregorian date to see its Islamic date and weekday, or enter a Hijri day, month, and year (AH) to find the exact Gregorian date.",
  },
  {
    title: "Browse the month grid or Islamic events",
    text: "Switch tabs to print a full Hijri-to-Gregorian month calendar, view estimated Ramadan and Eid dates for the year, calculate your Hijri age, or batch-convert CSV dates.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What is the Hijri date today in Pakistan?",
    a: "Look at the 'Today in Hijri' banner at the top of the tool. Because Pakistan's Central Ruet-e-Hilal Committee announces the new lunar month based on verified local crescent sightings, Pakistan's Islamic date is frequently 1 day behind Saudi Arabia's Umm al-Qura calendar—select the −1 day offset above to match local sighting.",
  },
  {
    q: "Why can the Islamic date differ between Saudi Arabia and Pakistan?",
    a: "Saudi Arabia publishes official dates in advance using the astronomical Umm al-Qura calendar (based on lunar conjunction and sunset in Makkah). Pakistan, India, and several other countries begin each Hijri month only after physical naked-eye crescent sighting after sunset, which often occurs one evening later due to longitude and moon altitude.",
  },
  {
    q: "When does Ramadan start this year?",
    a: "Open the 'Islamic Events & Hijri Age' tab above to see the estimated Gregorian start date for 1 Ramadan, Eid al-Fitr (1 Shawwal), and Eid al-Adha (10 Dhu al-Hijjah) for the current Hijri year. All future lunar dates remain subject to official local moon sighting.",
  },
  {
    q: "How many days are in a Hijri year?",
    a: "A Hijri (Islamic lunar) year has 12 lunar months of 29 or 30 days each, totalling 354 days in a common year or 355 days in a lunar leap year. Because it is 10 to 11 days shorter than the 365/366-day Gregorian solar year, Islamic months drift earlier across the seasons by about 11 days every year.",
  },
  {
    q: "What is the Umm al-Qura calendar?",
    a: "The Umm al-Qura calendar is the official astronomical Islamic calendar used in Saudi Arabia for civil and administrative dates. Modern browsers include Umm al-Qura data for roughly 1300–1600 AH (1882–2173 CE); for dates outside that window, this converter automatically switches to the tabular Islamic civil calendar.",
  },
];

const ABOUT = (
  <>
    <h2>About the Islamic Hijri calendar and conversion rules</h2>
    <p>
      The <strong>Islamic Hijri calendar</strong> (denoted <strong>AH</strong>, <em>Anno Hegirae</em>) is a purely
      lunar calendar of 12 months totalling 354 or 355 days, counting from the migration (Hijrah) of Prophet Muhammad
      (peace be upon him) from Makkah to Madinah in 622 CE. Unlike the solar Gregorian calendar, Hijri months are not
      tied to seasons, so Ramadan, Hajj, and Eid gradually cycle through winter, spring, summer, and autumn over a
      33-year period.
    </p>
    <h3>Umm al-Qura vs. local moon sighting vs. tabular civil</h3>
    <ul>
      <li>
        <strong>Umm al-Qura (<code>islamic-umalqura</code>):</strong> An astronomical calendar calculated from lunar
        birth and moonset after sunset in Makkah. Built directly into modern browser ICU engines for roughly 1300 AH to
        1600 AH.
      </li>
      <li>
        <strong>Local moon sighting (Ruet-e-Hilal):</strong> Communities in Pakistan, India, Bangladesh, and many
        Western mosques rely on physical crescent sightings. Using the <strong>−1 day</strong> adjustment aligns
        converted dates with a one-day-later local crescent announcement, and your preference is saved in your browser.
      </li>
      <li>
        <strong>Tabular / Civil (<code>islamic-civil</code>):</strong> A mathematical 30-year cycle alternating 30-day
        and 29-day months (with 11 leap years of 355 days). Useful for historical dates before 1882 CE or far-future
        dates beyond 2173 CE.
      </li>
    </ul>
    <h3>The 12 Hijri months</h3>
    <p>
      The Islamic year begins with <strong>Muharram</strong>, followed by <strong>Safar</strong>,{" "}
      <strong>Rabi al-Awwal</strong>, <strong>Rabi al-Thani</strong>, <strong>Jumada al-Ula</strong>,{" "}
      <strong>Jumada al-Akhirah</strong>, <strong>Rajab</strong>, <strong>Shaban</strong>, <strong>Ramadan</strong>,{" "}
      <strong>Shawwal</strong>, <strong>Dhu al-Qadah</strong>, and <strong>Dhu al-Hijjah</strong>. You can switch
      month labels between English transliteration, Arabic script (محرم), and Urdu titles (محرم الحرام) above.
    </p>
    <h3>Solar vs. lunar age &amp; Zakat planning</h3>
    <p>
      Because a lunar year is ~11 days shorter than a solar year, your Hijri age grows slightly faster than your
      Gregorian age—for example, someone who is 33 Gregorian years old is roughly 34 Hijri years old. Many Muslims also
      track the Hijri lunar year (<em>hawl</em>) for annual Zakat obligations and use the{" "}
      <a href="/exact-age-calculator/">Exact Age Calculator</a> or <a href="/days-between-dates/">Working Days</a>{" "}
      tools alongside this calendar.
    </p>
  </>
);

export default function Page() {
  return (
    <ToolPage site={site} slug={SLUG} steps={STEPS} faqs={FAQS} about={ABOUT}>
      <Tool />
    </ToolPage>
  );
}
