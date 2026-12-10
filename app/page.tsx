import { localizedPath, pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../site.config";
import { CountdownTool } from "./_components/CountdownTool";
import { HomeGroups } from "./_components/HomeGroups";
import "./_components/countdown.css";

export const metadata = pageMetadata(site, "");

const STEPS: Step[] = [
  { title: "Name the event", text: "Press Change event and type a name, such as \"Sara's wedding\" or \"Board exam\", up to 60 characters." },
  { title: "Pick the date and time", text: "Choose the date and the start time, or tick All day. Birthdays can repeat every year." },
  { title: "Choose a time zone", text: "The countdown starts in your own time zone. Pick another zone for an event abroad; clock changes are handled for you." },
  { title: "Share or download", text: "Copy a link, add the event to your calendar as an .ics file, or download a picture card for a status or story." },
];

const FAQS: Faq[] = [
  {
    q: "Does it work if I close the tab?",
    a: "Yes. A countdown is a fixed moment in time, so when you open the page again it shows the right time left. Saved countdowns stay in this browser until you clear them. The page does not need to stay open, and no reminder is sent.",
  },
  {
    q: "Can it count working days only?",
    a: "Turn on \"Also show working days left\" in More options. It counts working days from tomorrow to the event day, using the weekend days and holiday list you saved in the Days between dates calculator. Without saved settings it uses a Saturday and Sunday weekend.",
  },
  {
    q: "How are Eid dates estimated?",
    a: "Eid ul Fitr, Eid ul Adha and the start of Ramadan follow the Islamic lunar calendar. The tool converts the Hijri date with the Umm al-Qura calendar built into your browser, plus any moon-sighting adjustment you saved in the Hijri converter. The real date depends on the moon sighting announcement, which in Pakistan is made by the Ruet-e-Hilal Committee, so every Islamic preset is labelled estimated.",
  },
  {
    q: "Can I count days since an event?",
    a: "Yes. Tick \"Count up\" when you edit the event to see the days since, for example since you quit smoking or joined a new job. If you pick a date that has already passed, the counter switches to days since by itself and tells you.",
  },
];

const ABOUT = (
  <>
    <h2>How the countdown is worked out</h2>
    <p>
      The event date and time are turned into one exact moment in Coordinated Universal Time (UTC), using the rules of the
      time zone you picked. The time left is that moment minus the current time, split into days, hours, minutes and
      seconds. Working in UTC means a daylight saving change between now and the event is counted correctly: from midnight
      on Saturday 27 March 2027 in London to midnight on Monday 29 March is 1 day and 23 hours, because the clocks go
      forward on the Sunday.
    </p>
    <p>
      The display refreshes only while the page is visible. When you come back to a hidden tab it reads the clock again,
      so it never drifts. The plain sentence counts calendar days in the event&apos;s time zone, for example &quot;Your
      sister&apos;s wedding is in 47 days, on Sunday 24 January 2027&quot; when today is 8 December 2026.
    </p>
  </>
);

export default function Page() {
  return (
    <ToolPage
      site={site}
      slug=""
      steps={STEPS}
      faqs={FAQS}
      about={ABOUT}
      belowTool={<HomeGroups site={site} hijriHref={localizedPath("hijri-gregorian-date-converter")} />}
    >
      <CountdownTool />
    </ToolPage>
  );
}
