import type { Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { pageMetadata } from "#shared/seo";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "hours-and-minutes-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Choose date arithmetic, timesheet sum, or shift mode",
    text: "Use the first tab to add or subtract calendar and clock units from any date, or switch tabs to total timesheet entries or calculate shift length.",
  },
  {
    title: "Enter your date, time, and units",
    text: "Pick a date and time (down to seconds) or click a preset such as +30 days or +90 days, and optionally enable time-zone aware flight/travel conversion.",
  },
  {
    title: "Copy, share, or save to history",
    text: "Read the result in local format, ISO 8601 duration, and decimal hours, watch the live countdown timer, or save calculations to your local browser history.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What date is 90 days from today?",
    a: "Click the '+90 days' quick preset on the 'Add / Subtract from Date' tab above. Because it automatically starts from today's date in your browser, you immediately see the exact calendar date 90 days ahead along with its weekday and live countdown.",
  },
  {
    q: "How do I add hours and minutes together?",
    a: "Switch to the 'Sum Durations (Timesheet)' tab and type or paste durations separated by plus signs, commas, or new lines—for example '1:30 + 2:45 + 0:50' or '1h 30m'. The calculator totals minutes and seconds with base-60 carry-over and shows both HH:MM:SS and decimal hours.",
  },
  {
    q: "What happens when I add one month to January 31?",
    a: "Calendar months do not have a fixed length. Following standard month-end clamping rules, adding 1 month to January 31 lands on February 28 in a common year (or February 29 in a leap year) rather than spilling into March.",
  },
  {
    q: "How do I calculate hours worked overnight?",
    a: "Open the 'Time Between Two Clock Times' tab and enter your clock-in and clock-out times—for instance, 22:00 start and 06:30 end with a 30-minute break. When the end time is earlier than the start time, the tool automatically treats it as an overnight shift crossing midnight.",
  },
  {
    q: "How do I convert minutes to decimal hours?",
    a: "Divide the number of minutes by 60 (for example, 45 minutes = 45 ÷ 60 = 0.75 hours, and 5 hours 5 minutes = 5.0833 hours). Both the timesheet and shift tabs automatically display exact decimal hours alongside HH:MM:SS for payroll and invoicing.",
  },
];

const ABOUT = (
  <>
    <h2>Calendar arithmetic vs. elapsed time</h2>
    <p>
      Adding time to a date mixes two different systems: <strong>calendar units</strong> (years, months, weeks, days)
      and <strong>exact elapsed units</strong> (hours, minutes, seconds). When you add 1 month to January 31, the
      calculator clamps to the last valid day of February (28 or 29). When you add calendar days across a Daylight
      Saving Time (DST) transition, the local wall-clock hour is preserved (for example, Tuesday 09:00 plus 1 day stays
      09:00 even if the night was 23 or 25 hours long), whereas adding 24 hours advances by 86,400 exact seconds.
    </p>
    <h3>Time-zone aware travel &amp; flight arrivals</h3>
    <p>
      When scheduling flights or global deployments, enable <strong>Time-zone aware mode</strong> to pick a departure
      time zone (such as <code>Asia/Karachi</code>) and an arrival zone (such as <code>Europe/London</code>). Adding 8
      hours to a 14:00 departure in Karachi converts to UTC, adds 8 elapsed hours, and formats the exact local arrival
      time in London.
    </p>
    <h3>Timesheet maths &amp; ISO 8601 durations</h3>
    <ul>
      <li>
        <strong>Base-60 carry-over:</strong> Adding <code>1:30 + 2:45 + 0:50</code> totals 180 + 165 + 50 = 305 minutes,
        which equals <strong>05:05:00</strong> (5 hours 5 minutes), or <strong>5.0833</strong> decimal hours for
        timesheets.
      </li>
      <li>
        <strong>ISO 8601 duration strings:</strong> Technical APIs, calendars, and cron specs represent durations with a
        leading <code>P</code> and a <code>T</code> before time components—for example, 1 year, 2 months, 3 days, and 4
        hours is written <code>P1Y2M3DT4H</code>.
      </li>
      <li>
        <strong>Overnight shifts &amp; breaks:</strong> If a shift begins at 21:30 and ends at 05:30 with a 30-minute
        unpaid meal break, the gross span is 8 hours and the net payable time is <strong>7.50 hours</strong>.
      </li>
    </ul>
    <p>
      Need to count business days between two calendar dates instead? Try the{" "}
      <a href="/days-between-dates/">Date Difference &amp; Working Days</a> calculator, or work out your
      <a href="/exact-age-calculator/">exact age</a> in years, months and days.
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
