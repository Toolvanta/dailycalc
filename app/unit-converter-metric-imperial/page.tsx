import { Link } from "#shared/ui/Link";
import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { getCommonConversions } from "../../lib/unitdesk/unit-swap/pairs";
import { Tool } from "./Tool";

const SLUG = "unit-converter-metric-imperial";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Search or pick a category",
    text: "Type any unit name, symbol or alias (such as ft, feet, psi, bar or kWh) in the search bar, or choose from 18 categories.",
  },
  {
    title: "Enter a value in either box",
    text: "Type in the From or To field to convert in both directions instantly. Decimals, decimal commas, and scientific notation are supported.",
  },
  {
    title: "Compare all units or batch convert",
    text: "Inspect every unit in the category at once, switch to Batch mode for columns of numbers, or parse mixed feet-inches and stone-pounds.",
  },
  {
    title: "Copy, pin, or share a link",
    text: "Copy the plain number or number with unit, pin favourite pairs for next time, export CSV tables, or copy a shareable URL.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How do I convert metric to imperial units quickly?",
    a: "Keep a few exact anchors in mind: 1 inch is exactly 2.54 cm, 1 foot is 0.3048 m, 1 mile is 1.609344 km, 1 pound is 0.45359237 kg, and 1 US gallon is 3.785411784 litres. For everyday mental estimates, multiply kg by 2.2 to get pounds and km by 0.62 to get miles, then use this converter whenever you need full precision.",
  },
  {
    q: "Why is 1 inch defined as exactly 2.54 cm?",
    a: "In 1959, the United States, United Kingdom, Canada, Australia, New Zealand and South Africa signed the International Yard and Pound Agreement. It fixed the international yard at exactly 0.9144 metres, which makes 1 foot exactly 0.3048 metres and 1 inch (1/12 of a foot) exactly 2.54 centimetres.",
  },
  {
    q: "What is the difference between a US gallon and a UK imperial gallon?",
    a: "A US liquid gallon is 3.785411784 litres (128 US fluid ounces), whereas a UK imperial gallon is 4.54609 litres (160 UK fluid ounces). That makes the UK gallon roughly 20.095% larger, which is why US mpg and UK mpg fuel economy numbers cannot be compared directly without converting.",
  },
  {
    q: "Is a kilobyte 1000 bytes or 1024 bytes?",
    a: "Under the SI and IEC standards used by storage manufacturers, 1 kilobyte (kB) is 1,000 bytes (10³), 1 MB is 1,000,000 bytes, and 1 TB is 10¹² bytes. The binary power-of-two units used by operating systems are kibibytes (KiB = 1,024 bytes), mebibytes (MiB = 1,024²), and gibibytes (GiB = 1,024³).",
  },
  {
    q: "Why does L/100 km go down when mpg goes up?",
    a: "Litres per 100 km measures fuel consumed per fixed distance (lower is more efficient), while miles per gallon and km/L measure distance travelled per unit of fuel (higher is more efficient). Because they are reciprocals, 5 L/100 km equals 47.04 mpg (US), while 10 L/100 km equals 23.52 mpg (US).",
  },
];

const COMMON_ROWS = getCommonConversions();

const ABOUT = (
  <>
    <h2>Exact Conversion Factors, Significant Figures &amp; Worked Examples</h2>
    <p>
      Every linear unit in UnitSwap converts to an exact International System (SI) base unit and back using
      internationally agreed definitions. Length converts through the metre, mass through the kilogram, area through
      square metres, volume through litres, pressure through pascals, energy through joules, and force through newtons.
      Because conversions always pass through one exact base unit rather than chaining rounded intermediate decimals,
      round-trip calculations remain accurate to floating-point precision.
    </p>
    <h3>Key Exact Definitions Used Here</h3>
    <ul>
      <li>
        <strong>Length:</strong> 1 in = 0.0254 m exactly; 1 ft = 0.3048 m; 1 yd = 0.9144 m; 1 mi = 1,609.344 m; 1
        nautical mile = 1,852 m.
      </li>
      <li>
        <strong>Mass:</strong> 1 lb = 0.45359237 kg exactly; 1 oz = 1/16 lb; 1 stone = 14 lb; 1 troy oz = 31.1034768 g;
        1 metric carat = 200 mg.
      </li>
      <li>
        <strong>Volume:</strong> 1 US gallon = 3.785411784 L; 1 UK imperial gallon = 4.54609 L; 1 oil barrel = 42 US
        gallons (158.9873 L).
      </li>
      <li>
        <strong>Temperature:</strong> °F = (°C × 9/5) + 32 and K = °C + 273.15. Values below absolute zero (−273.15 °C,
        −459.67 °F, 0 K, 0 °R) are rejected automatically.
      </li>
    </ul>
    <h3>US vs. Imperial Customary Units</h3>
    <p>
      While US and UK lengths (inch, foot, yard, mile) and avoirdupois weights (ounce, pound) are identical, volume and
      tonnage differ. A US short ton is 2,000 lb (907.185 kg), while a UK long ton is 2,240 lb (1,016.047 kg) and a
      metric tonne is 1,000 kg. Similarly, a US cup is 236.59 ml whereas a UK imperial cup is half a UK pint (284.13
      ml). Always check the unit label when following international specifications or recipes.
    </p>
    <h3>Worked Examples</h3>
    <p>
      <strong>Example 1 (Height):</strong> Convert 5 ft 11 in to centimetres. First convert feet to inches: (5 × 12) +
      11 = 71 in. Multiply by 2.54 cm/in = <strong>180.34 cm</strong>.
    </p>
    <p>
      <strong>Example 2 (Fuel economy):</strong> Convert 6 L/100 km to US mpg. Because 100 km = 62.1371 mi and 1 US
      gal = 3.78541 L, divide the constant 235.21458 by 6 L/100 km = <strong>39.20 mpg (US)</strong>.
    </p>
    <h3>Common Conversions Reference</h3>
    <div className="tk-table-wrap">
      <table className="tk-table">
        <thead>
          <tr>
            <th scope="col">Conversion</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {COMMON_ROWS.map((row) => (
            <tr key={row.pair}>
              <td>
                <Link href={row.href} className="us-table-link">
                  {row.pair}
                </Link>
              </td>
              <td>{row.converted}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);

export default function Page() {
  return (
    <ToolPage site={site} slug={SLUG} steps={STEPS} faqs={FAQS} about={ABOUT}>
      <Tool />
    </ToolPage>
  );
}
