import type { Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { pageMetadata } from "#shared/seo";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "days-between-dates";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Select start and end dates",
    text: "Choose your date range and toggle whether the end date should be included (both endpoints counted) or excluded (elapsed difference).",
  },
  {
    title: "Set your weekend and half-day schedule",
    text: "Pick a preset such as Saturday + Sunday or Friday + Saturday (Gulf), or toggle individual weekday checkboxes and ½-day workdays.",
  },
  {
    title: "Load or paste public holidays",
    text: "Click Pakistan, UK, or US holiday presets for the current and next year, then edit or paste any custom company holidays in YYYY-MM-DD format.",
  },
  {
    title: "Compute working days, business hours, or deadlines",
    text: "View total calendar days, working days, hours/minutes/seconds, business hours, a visual calendar grid, or switch tabs to add/subtract N business days.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How many working days are between two dates?",
    a: "Working days equal total calendar days in the range minus weekend days and any public holidays that fall on a weekday. This calculator uses whole-week arithmetic so even multi-decade ranges compute instantaneously without double-counting holidays that already fall on a weekend.",
  },
  {
    q: "Does the date difference include the end date?",
    a: "Use the 'Include end date' toggle at the top of the tool to choose either convention. When enabled (default for project schedules and leave), both the start and end dates are counted; when disabled (elapsed difference, like hotel nights or invoice age), only start up to end-minus-one is counted.",
  },
  {
    q: "How do I add 10 business days to a date?",
    a: "Switch to the 'Add / Subtract Working Days' tab, enter your start date, choose 'Add working days (forward)', and enter 10. The calculator steps past your configured weekend days and listed public holidays to give the exact target deadline date.",
  },
  {
    q: "How many working days are in a year in Pakistan?",
    a: "A standard 365-day year with a Saturday–Sunday weekend has 260 or 261 weekdays. Subtracting roughly 12–15 gazetted Pakistan public holidays (national days plus Eid al-Fitr, Eid al-Adha, Ashura, and Eid Milad-un-Nabi when they fall on weekdays) typically leaves 246 to 251 working days—or around 295 days for offices with a Sunday-only weekend.",
  },
  {
    q: "How are public holidays handled if they fall on a weekend?",
    a: "Any listed holiday that falls on a selected weekend day is already excluded as part of the weekend and is not subtracted a second time. For UK and US presets, substitute or observed weekday dates are already generated automatically.",
  },
];

const ABOUT = (
  <>
    <h2>Inclusive vs. exclusive date counting &amp; working-day rules</h2>
    <p>
      Date calculations often cause off-by-one confusion because different professions count boundaries differently.
      For example, counting <strong>nights of stay</strong> or <strong>days elapsed</strong> from Monday to Friday
      gives <strong>4 days</strong> (excluding the end date), whereas counting <strong>leave days or sprint workdays</strong>{" "}
      from Monday through Friday gives <strong>5 working days</strong> (including both start and end dates). Having an
      explicit <em>Include end date</em> switch keeps both calendar differences and business-day totals consistent.
    </p>
    <h3>Weekends around the world &amp; half-day Saturdays</h3>
    <ul>
      <li>
        <strong>Saturday + Sunday:</strong> Standard across Pakistan corporate/IT offices, Europe, the Americas, India,
        and East Asia.
      </li>
      <li>
        <strong>Friday + Saturday:</strong> Common across Saudi Arabia, Qatar, Kuwait, Oman, Bahrain, Egypt, and Jordan
        (note that the UAE shifted federal government weekends to Saturday–Sunday with a Friday half-day in 2022).
      </li>
      <li>
        <strong>Sunday only (with optional Saturday half-day):</strong> Still used by many schools, retail businesses,
        and factories in South Asia. Use the <code>½</code> toggle next to Saturday to count each Saturday as 0.5
        working day.
      </li>
    </ul>
    <h3>Public holiday presets &amp; lunar estimation</h3>
    <p>
      Loading the <strong>Pakistan Holidays</strong> preset populates fixed national dates—Kashmir Day (5 Feb), Pakistan
      Day (23 Mar), Labour Day (1 May), Independence Day (14 Aug), Iqbal Day (9 Nov), and Quaid-e-Azam Day (25 Dec)—plus
      estimated Islamic holidays (Ashura, Eid Milad-un-Nabi, Eid al-Fitr, and Eid al-Adha) calculated from the Umm
      al-Qura calendar. Because official Eid announcements depend on local Ruet-e-Hilal moon sightings, you can freely
      adjust any date in the holiday box before exporting or sharing.
    </p>
    <h3>Example: Project deadline with holidays</h3>
    <p>
      Suppose a contract starts on Friday, 13 August and allows 5 business days on a Saturday–Sunday schedule in
      Pakistan. Skipping Saturday, Sunday, and any weekday holiday, the deadline advances only on valid working days and
      reports the exact calendar span, skipped weekends, and skipped holidays—or check the{" "}
      <a href="/hours-and-minutes-calculator/">Add/Subtract Time</a> tool when you need hour-by-hour shift calculations.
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
