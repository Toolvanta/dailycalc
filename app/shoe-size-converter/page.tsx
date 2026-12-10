import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "../clothing-size-converter/Tool";

const SLUG = "shoe-size-converter";
export const metadata = pageMetadata(site, SLUG);

const FAQS: Faq[] = [
  {
    q: "How do I convert my shoe size between US, UK and EU?",
    a: "Pick men, women or kids, choose the size system you know (US, UK, EU or foot length in cm), enter your size, and the equivalent sizes in the other systems appear below.",
  },
  {
    q: "Should I size by foot length?",
    a: "Yes, when in doubt. Measure your longer foot in cm, choose the foot-length option, and compare the result with the brand's own chart, since brands differ by up to half a size.",
  },
];

const ABOUT = (
  <>
    <h2>Shoe sizes around the world</h2>
    <p>
      US, UK and EU shoe sizes use different starting points and steps, and men&apos;s, women&apos;s and kids&apos; sizes
      are not interchangeable. This converter uses standard size tables and works entirely in your browser. The same
      tool also converts clothing letter sizes (S, M, L) to US, UK and EU numbers further down the page.
    </p>
  </>
);

export default function Page() {
  return (
    <ToolPage site={site} slug={SLUG} faqs={FAQS} about={ABOUT}>
      <Tool />
    </ToolPage>
  );
}
