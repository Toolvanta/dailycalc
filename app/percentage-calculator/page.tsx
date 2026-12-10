import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "percentage-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Find your percentage card",
    text: "All 11 percentage tools are visible side by side — X% of Y, % change, reverse percentage, discounts, margin vs. markup, grades, and share of total.",
  },
  {
    title: "Type your numbers in the sentence",
    text: "Fill the blanks directly in plain English, such as “What is 15% of 200?” or “220 is after 10% increase”.",
  },
  {
    title: "Verify the formula & working",
    text: "Each card updates immediately with the exact formula, one-line arithmetic working, and visual percentage bar.",
  },
  {
    title: "Copy or share the URL",
    text: "Click Copy on any answer, download a CSV breakdown for share-of-total lists, or share the link with your inputs preserved.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How do I calculate a percentage of a number?",
    a: "Divide the percentage by 100 and multiply by the number: (X ÷ 100) × Y. For example, 15% of 200 is (15 ÷ 100) × 200 = 0.15 × 200 = 30.",
  },
  {
    q: "How do I calculate percentage increase or decrease between two numbers?",
    a: "Subtract the starting value from the new value, divide by the absolute starting value, and multiply by 100: ((To − From) ÷ |From|) × 100. For example, going from 80 to 100 is (20 ÷ 80) × 100 = +25%.",
  },
  {
    q: "How do I find the original price before a discount or tax (reverse percentage)?",
    a: "Divide the final price by (1 − rate/100) for a discount or (1 + rate/100) for an increase/tax. For example, if a jacket costs 1,800 after a 10% discount, the original price was 1,800 ÷ 0.90 = 2,000. Do not simply add 10% back, because 10% of 1,800 is only 180.",
  },
  {
    q: "What is the difference between percent change and percentage points?",
    a: "Percentage points (pp) measure the simple arithmetic difference between two percentages, while relative percent change measures the proportional shift. If a bank rate rises from 10% to 15%, that is +5 percentage points, which equals a +50% relative increase.",
  },
  {
    q: "Is profit margin the same as markup?",
    a: "No. Markup divides profit by cost price, while profit margin divides profit by selling price. If an item costs 100 and sells for 150, profit is 50: markup is 50 ÷ 100 = 50%, whereas margin is 50 ÷ 150 = 33.33%.",
  },
];

const ABOUT = (
  <>
    <h2>Percentage Calculator Guide: Formulas &amp; Worked Examples</h2>
    <p>
      Percentages express parts per hundred (<code>1% = 1/100 = 0.01</code>). Because everyday finance, shopping,
      business pricing, and school exams ask percentage questions in very different ways, this page keeps every common
      formula open together with its exact arithmetic working.
    </p>

    <h3>Percent Change vs. Percent Difference</h3>
    <p>
      <strong>Percentage change</strong> is directional: it compares a new value against a starting baseline via{" "}
      <code>((B − A) ÷ |A|) × 100</code>. Reversing the numbers gives a different percentage (+25% from 80 to 100 vs.
      −20% from 100 to 80). <strong>Percentage difference</strong> is symmetric and compares two peer numbers against
      their average: <code>|A − B| ÷ |(A + B) / 2| × 100</code>.
    </p>

    <h3>Reverse Percentages &amp; Successive Discounts</h3>
    <p>
      A common mistake with discounts and sales tax is adding or subtracting the same percentage on the final total.
      Suppose an invoice in Pakistan is <strong>PKR 11,800</strong> inclusive of <strong>18% GST</strong>. To find the
      pre-tax amount, divide by <code>1 + 0.18 = 1.18</code>: <code>11,800 ÷ 1.18 = PKR 10,000</code> (tax = PKR
      1,800). Likewise, if a salary of PKR 100,000 receives a 15% annual increment, the new salary is{" "}
      <code>100,000 × 1.15 = PKR 115,000</code>.
    </p>
    <p>
      With <strong>successive discounts</strong>, percentages never simply add together. A 20% seasonal sale followed by
      an extra 10% card discount multiplies the remaining price: <code>1000 × 0.80 × 0.90 = 720</code>, giving an
      effective total discount of <strong>28%</strong>, not 30%.
    </p>

    <h3>Exam Marks, Margin &amp; Markup</h3>
    <ul>
      <li>
        <strong>Grade / Board Marks Percentage:</strong> Divide marks obtained by total marks and multiply by 100. For
        example, <code>935 ÷ 1100 × 100 = 85.00%</code>.
      </li>
      <li>
        <strong>Profit Margin vs. Markup:</strong> Retailers price from cost using markup (<code>Profit ÷ Cost</code>),
        while financial statements report margin (<code>Profit ÷ Revenue</code>). A 50% markup always corresponds to a
        33.33% margin.
      </li>
      <li>
        <strong>Share of Total:</strong> Paste budget items or expense rows to inspect each category&apos;s exact share
        and export the breakdown as CSV.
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
