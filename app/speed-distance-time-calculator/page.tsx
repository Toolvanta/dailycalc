import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "speed-distance-time-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Choose what to solve for",
    text: "Pick whether you want to calculate travel time, average speed/pace, or total distance.",
  },
  {
    title: "Enter the two known values",
    text: "Type distances in km, miles or metres, speeds in km/h, mph, knots or running pace (min/km or min/mile), and durations as hh:mm:ss or 45m.",
  },
  {
    title: "Check arrival time and pace",
    text: "Read your converted speed and pace immediately, and add a departure clock time to see the arrival time with automatic day rollover.",
  },
  {
    title: "Generate splits, multi-leg averages or race predictions",
    text: "Open the tabs below to export km/mile split tables as CSV, calculate multi-leg harmonic averages, or predict 5K to marathon times.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What is the formula for speed, distance and time?",
    a: "Speed = Distance ÷ Time, Distance = Speed × Time, and Time = Distance ÷ Speed. All three equations come from the same relationship, so entering any two values in consistent units determines the third.",
  },
  {
    q: "How do I convert pace (min/km or min/mile) to speed?",
    a: "Divide 60 by your pace in decimal minutes. For example, a 5:00 min/km pace is 60 ÷ 5 = 12 km/h, and a 4:30 min/km pace (4.5 minutes) is 60 ÷ 4.5 = 13.33 km/h. To convert min/km to min/mile, multiply by 1.609344.",
  },
  {
    q: "How long does it take to drive 100 km at 80 km/h?",
    a: "Divide 100 km by 80 km/h to get 1.25 hours, which equals 1 hour and 15 minutes (0.25 × 60 = 15 minutes).",
  },
  {
    q: "How do I calculate average speed for a trip with stops or different speeds?",
    a: "Always divide total distance by total elapsed time (including any stops). Never average the speeds of two legs directly unless both legs took the exact same amount of time—driving 60 km at 60 km/h (1 hour) and 60 km at 30 km/h (2 hours) covers 120 km in 3 hours, an average of 40 km/h rather than 45 km/h.",
  },
  {
    q: "What is a knot in km/h and mph?",
    a: "One knot is exactly 1 nautical mile per hour, or 1.852 km/h (about 1.15078 mph). Aviation and marine navigation use knots because 1 nautical mile corresponds closely to 1 arcminute of latitude.",
  },
];

const ABOUT = (
  <>
    <h2>The Speed–Distance–Time Triangle, Running Pace &amp; Multi-Leg Trips</h2>
    <p>
      Whether you are planning a highway drive, pacing a 10K run, or checking marine speeds in knots, every calculation
      rests on one formula: <strong>Distance = Speed × Time</strong>. Internally, this tool converts all inputs to SI
      metres, seconds and metres per second before converting back into your chosen display units so mixed inputs like
      miles + minutes + min/km stay exact.
    </p>
    <h3>Pace vs. Speed for Runners</h3>
    <p>
      Drivers think in distance per hour (km/h or mph), while runners and walkers think in minutes per unit distance
      (min/km or min/mile). Because pace is the reciprocal of speed, a faster run means a <em>lower</em> pace number:
    </p>
    <ul>
      <li>
        <strong>6:00 min/km</strong> = 10.0 km/h (9:39 min/mile, 6.21 mph) — comfortable aerobic pace.
      </li>
      <li>
        <strong>5:00 min/km</strong> = 12.0 km/h (8:03 min/mile, 7.46 mph) — a 25:00 5K or 50:00 10K.
      </li>
      <li>
        <strong>4:00 min/km</strong> = 15.0 km/h (6:26 min/mile, 9.32 mph) — a 20:00 5K.
      </li>
    </ul>
    <h3>The Harmonic Mean Trap on Multi-Leg Trips</h3>
    <p>
      Suppose you drive 60 km uphill at 30 km/h and return 60 km downhill at 60 km/h. Your average speed is{" "}
      <strong>not</strong> 45 km/h. You spent 2 hours climbing and only 1 hour descending—120 km divided by 3 hours
      equals <strong>40 km/h</strong>. Use the Multi-leg Average Speed tab to compute true time-weighted averages across
      any number of segments.
    </p>
    <h3>Riegel Race Time Prediction</h3>
    <p>
      In 1977, engineer Peter Riegel observed that endurance race times scale roughly by{" "}
      <code>T₂ = T₁ × (D₂ ÷ D₁)^1.06</code>. Because longer races add fatigue, doubling your race distance takes
      slightly more than twice as long (about 2.085×). Enter any recent race result to project finish times from 5K to
      the marathon.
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
