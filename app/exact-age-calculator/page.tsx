import type { Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { pageMetadata } from "#shared/seo";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "exact-age-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Enter your date of birth",
    text: "Pick your birth date and keep the reference date on Today—or choose a future cutoff date such as 1 January for exam or job forms.",
  },
  {
    title: "Choose your Feb 29 leap-year rule",
    text: "If you were born on February 29, pick whether common-year birthdays are counted on February 28 or March 1.",
  },
  {
    title: "Optionally check job or exam eligibility",
    text: "Enable the eligibility checker (with quick presets like CSS/PMS 21–30 years) to verify whether you fall inside the age window or by how many days.",
  },
  {
    title: "Explore Hijri age, milestones, or share card",
    text: "See live-ticking seconds, your Islamic lunar age, upcoming 10,000-day milestones, two-person age comparison, or download a PNG/SVG age card.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How do I calculate my exact age in years, months and days?",
    a: "Subtract whole completed calendar years first, then completed calendar months (handling 28-, 29-, 30-, and 31-day months accurately), and finally count the remaining days from the last monthly anniversary to the target date. This tool uses UTC calendar math so daylight saving shifts never distort the day count.",
  },
  {
    q: "How old will I be on a specific date?",
    a: "Change the 'Age on date' field to any past or future date—such as a university admission deadline, retirement date, or January 1 cutoff—to compute your exact age in years, months, and days on that exact day.",
  },
  {
    q: "How are leap-year (Feb 29) birthdays counted?",
    a: "Different countries and legal systems follow one of two conventions in non-leap years: celebrating on February 28 (the last day of February) or on March 1 (the day after February 28). Use the 'Feb 29 birthday rule' selector above to switch between both conventions.",
  },
  {
    q: "How many days old am I?",
    a: "Your total days lived equals the exact count of 24-hour calendar days between your birth date and the reference date, automatically accounting for every leap day (February 29) in between. You can also view your next 10,000-day or 1-billion-second milestone under the Milestones tab.",
  },
  {
    q: "How do I check age limit for a government job?",
    a: "Set 'Age on date' to the official closing or cutoff date stated in the job advertisement (commonly 1 January or the application deadline), turn on the eligibility checker, and enter the minimum and maximum allowed age. The tool shows immediately whether you qualify or by how many days you are over or under the limit.",
  },
];

const ABOUT = (
  <>
    <h2>How exact calendar age &amp; eligibility math work</h2>
    <p>
      Calculating chronological age in years, months, and days is subtly different from dividing total days by 365.25.
      Because calendar months vary from 28 to 31 days and leap years add an extra day every four years (except century
      years not divisible by 400), exact age counts <strong>full completed years</strong>, then{" "}
      <strong>full completed months</strong>, and finally the remaining days up to the reference date.
    </p>
    <h3>Example: Checking Pakistani job &amp; exam cutoffs (CSS, PMS, FPSC, PPSC)</h3>
    <p>
      Competitive exams and government recruitment boards in Pakistan—such as CSS (usually 21–30 years on 31 December or
      1 January), PPSC, FPSC, and armed forces commissions—evaluate age against a fixed cutoff date rather than today.
      Even a single day over the upper limit can disqualify an application. By entering your DOB, setting the exact
      cutoff date, and toggling the eligibility checker, you get a clear pass/fail readout plus the exact margin in days.
    </p>
    <h3>Solar age vs. Hijri (lunar) age</h3>
    <p>
      In addition to your Gregorian age, the calculator displays your <strong>Hijri (lunar) age</strong> using the Umm
      al-Qura Islamic calendar. Because a lunar year is roughly 354.37 days—about 11 days shorter than a solar year—your
      Hijri age increases slightly faster; someone aged 30 in Gregorian years is nearly 31 in Hijri years. For full
      date-by-date lunar conversion, visit our <a href="/hijri-gregorian-date-converter/">Hijri ↔ Gregorian Converter</a>.
    </p>
    <h3>Milestones, planetary ages &amp; two-person comparisons</h3>
    <ul>
      <li>
        <strong>Round-day &amp; billion-second milestones:</strong> Discover the exact date you reach 10,000, 15,000, or
        20,000 days alive—or 1 billion seconds (~31.7 years).
      </li>
      <li>
        <strong>Compare two ages:</strong> Find the exact calendar difference between two birth dates and the{" "}
        <em>double-age date</em> when the older person is precisely twice as many days old as the younger person.
      </li>
      <li>
        <strong>Local share cards:</strong> Export a crisp PNG or SVG milestone card rendered directly in your browser
        with zero server uploads.
      </li>
    </ul>
  </>
);

export default function Page() {
  return (
    <ToolPage site={site} slug={SLUG} steps={STEPS} faqs={FAQS} about={ABOUT}>
      <Tool />
    </ToolPage>
  );
}
