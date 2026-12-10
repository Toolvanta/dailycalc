import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "online-stopwatch-with-laps";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  { title: "Press Start", text: "Tap the big Start button or press the space bar. The clock starts at 00:00.00." },
  { title: "Press Lap", text: "Tap Lap or press L each time a lap ends. Each lap shows its own time, the running total and the change from the lap before." },
  { title: "Press Stop", text: "Tap Stop or press the space bar again. Press Resume to carry on from the same time, or R to reset." },
  { title: "Download laps", text: "Copy the laps, download them as stopwatch-laps.csv for a spreadsheet, or print the table." },
];

const FAQS: Faq[] = [
  {
    q: "Does it keep running if I switch tabs?",
    a: "Yes. The stopwatch stores the moment you pressed Start and works out the time from the clock, so a tab in the background or a phone that locks still shows the right time when you come back. It also survives a page reload because the start stamp and laps are saved in your browser.",
  },
  {
    q: "How accurate is it?",
    a: "The time comes from the browser's high resolution clock, which is far finer than the hundredths shown. The real limit is your reaction time when you tap. For races that need official times, use proper timing equipment.",
  },
  {
    q: "Can I name laps?",
    a: "Yes. Tap the name cell of any lap and type, for example a runner's name. Names are included when you copy the laps or download the CSV.",
  },
  {
    q: "Will it keep my screen on?",
    a: "Turn on \"Keep screen awake\" in More options. It uses the Screen Wake Lock feature where the browser supports it, and only while a timer is running. If your browser does not support it, the page says so.",
  },
  {
    q: "What does the interval timer do?",
    a: "It alternates work and rest periods for the number of rounds you set, with a short tone at each change. With rest set to 0 the rounds run back to back. The plank preset is 40 seconds of work and 20 seconds of rest for 8 rounds, 7 minutes 40 seconds in total.",
  },
];

const ABOUT = (
  <>
    <h2>How the stopwatch keeps time</h2>
    <p>
      Many online stopwatches add a hundredth of a second every time the screen redraws. Browsers slow those redraws in
      background tabs, so the count falls behind. This stopwatch does not count ticks. It records the moment you press
      Start and, whenever the display updates, subtracts that moment from the current time.
    </p>
    <p>
      <strong>elapsed = now - start - paused time</strong>, and{" "}
      <strong>lap time = elapsed at this lap - elapsed at the previous lap</strong>.
    </p>
    <p>
      Worked example: you press Start, then Lap at 1:02.00, 2:00.00 and 3:05.50. The lap times are 1:02.00, 0:58.00 and
      1:05.50. Lap 2 is the fastest (4.00 seconds quicker than lap 1) and lap 3 the slowest. The average lap is 1:01.83.
    </p>
    <p>
      Past one hour the display adds hours, and past 24 hours it adds days, so a long session never wraps back to zero.
      The countdown timer goes up to 99:59:59 and plays a short tone made in the browser when it ends. Nothing is
      uploaded; the session is saved only in this browser so a reload does not lose it.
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
