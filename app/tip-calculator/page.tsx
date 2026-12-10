import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "tip-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  { title: "Enter the bill", text: "Type the amount on the bill. Commas are fine: 4,500 and 4500 both work." },
  { title: "Pick a tip", text: "Tap 5%, 10%, 15% or 20%, type your own percent, or enter a fixed amount." },
  { title: "Set the people", text: "Use the plus and minus buttons for how many people share the bill." },
  { title: "Round if you like", text: "Under More options, round the total up to the nearest 10, 50 or 100, or round each share up. The extra is shown separately." },
];

const FAQS: Faq[] = [
  {
    q: "Should I tip on the amount before tax?",
    a: "That is your choice and customs differ. Turn on \"Tip on the amount before tax or service charge\" and enter the tax percent on the bill; the tool works out the pre-tax amount and uses it as the base. For a bill of 1,150 that includes 15% tax, the pre-tax amount is 1,000, so a 10% tip is 100 instead of 115.",
  },
  {
    q: "What if a service charge is already added?",
    a: "Many restaurants add a service charge to the bill. Check the bill first. If one is there, you may decide a further tip is not needed: pick 0%, or enter the service charge percent so you can tip on the amount before it.",
  },
  {
    q: "How do I split unevenly?",
    a: "Turn on Uneven split and enter what each person ordered. Shared items such as a starter are split equally. Tax and tip are shared in proportion to each person's order, so the person who ordered more pays more of the tip. Pick who paid to see who owes whom.",
  },
  {
    q: "Why does one person pay one paisa more?",
    a: "Money cannot be split into fractions of a paisa or cent. The tool works in whole paisa so the shares always add back to the exact total. When a total does not divide evenly, the leftover paisa goes to the first person and the result says so. For example 100.00 split three ways is 33.34, 33.33 and 33.33.",
  },
];

const ABOUT = (
  <>
    <h2>How the tip and shares are calculated</h2>
    <p>
      <strong>tip = base x tip rate</strong>, <strong>total = bill + tip</strong> and{" "}
      <strong>share = total / people</strong>. The base is the bill as printed, or the amount before tax or service charge if
      you choose that option.
    </p>
    <p>
      Worked example: a bill of Rs 4,500 with a 10% tip for 4 people. 4,500 x 10% = 450 tip, total 4,950, so each person
      pays 1,237.50.
    </p>
    <p>
      Every amount is handled in whole paisa (or cents), never in floating point fractions, so the shares add back exactly
      to the total. Rounding up to the nearest 10, 50 or 100 adds a small extra, which is shown on its own line so nobody
      is surprised. Nothing you type leaves your browser, and amounts go into a link only when you press Share.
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
