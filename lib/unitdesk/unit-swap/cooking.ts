// Cooking volumes (ml), ingredient densities, kitchen fractions, and recipe line parser.
// Densities are grams per US customary cup (236.5882365 ml); results are approximate.

export const US_CUP_ML = (3.785411784 * 1000) / 16; // 236.5882365 ml

export type CupStandardId = "us" | "us-legal" | "metric" | "uk" | "jp";
export type TbspStandardId = "us" | "metric" | "au";

export const CUP_STANDARDS: Record<CupStandardId, { id: CupStandardId; name: string; ml: number }> = {
  us: { id: "us", name: "US customary (236.59 ml)", ml: US_CUP_ML },
  "us-legal": { id: "us-legal", name: "US legal / nutrition (240 ml)", ml: 240 },
  metric: { id: "metric", name: "Metric (250 ml)", ml: 250 },
  uk: { id: "uk", name: "UK imperial (284.13 ml)", ml: 4546.09 / 16 },
  jp: { id: "jp", name: "Japanese (200 ml)", ml: 200 },
};

export const TBSP_STANDARDS: Record<TbspStandardId, { id: TbspStandardId; name: string; ml: number; tspMl: number }> = {
  us: { id: "us", name: "US tablespoon (14.79 ml)", ml: US_CUP_ML / 16, tspMl: US_CUP_ML / 48 },
  metric: { id: "metric", name: "Metric / UK tablespoon (15 ml)", ml: 15, tspMl: 5 },
  au: { id: "au", name: "Australian tablespoon (20 ml)", ml: 20, tspMl: 5 },
};

export type VolumeUnit = { id: string; name: string; short: string; ml: number };
export type WeightUnit = { id: string; name: string; short: string; g: number; desi?: boolean };

export function getVolumeUnits(cupStd: CupStandardId = "us", tbspStd: TbspStandardId = "us"): VolumeUnit[] {
  const cup = CUP_STANDARDS[cupStd];
  const tbsp = TBSP_STANDARDS[tbspStd];
  return [
    { id: "cup", name: `Cup (${cup.id.toUpperCase()}, ${Math.round(cup.ml * 10) / 10} ml)`, short: "cup", ml: cup.ml },
    { id: "mcup", name: "Metric cup (250 ml)", short: "metric cup", ml: 250 },
    { id: "tbsp", name: `Tablespoon (${tbsp.id.toUpperCase()}, ${Math.round(tbsp.ml * 10) / 10} ml)`, short: "tbsp", ml: tbsp.ml },
    { id: "tsp", name: `Teaspoon (${Math.round(tbsp.tspMl * 10) / 10} ml)`, short: "tsp", ml: tbsp.tspMl },
    { id: "floz", name: "Fluid ounce (US, 29.57 ml)", short: "fl oz", ml: US_CUP_ML / 8 },
    { id: "ml", name: "Millilitre (ml)", short: "ml", ml: 1 },
    { id: "l", name: "Litre (L)", short: "L", ml: 1000 },
    { id: "stick", name: "Butter stick (½ US cup / 118.3 ml)", short: "stick", ml: US_CUP_ML / 2 },
  ];
}

export const volumes: VolumeUnit[] = getVolumeUnits("us", "us");

export const weights: WeightUnit[] = [
  { id: "g", name: "Gram (g)", short: "g", g: 1 },
  { id: "kg", name: "Kilogram (kg)", short: "kg", g: 1000 },
  { id: "oz", name: "Ounce (oz)", short: "oz", g: 453.59237 / 16 },
  { id: "lb", name: "Pound (lb)", short: "lb", g: 453.59237 },
  { id: "tola", name: "Tola (11.664 g)", short: "tola", g: 11.6638038, desi: true },
  { id: "pao", name: "Pao (¼ seer ≈ 233.3 g)", short: "pao", g: 233.276076, desi: true },
];

export type IngredientGroup =
  | "Flours & Starches"
  | "Sugars & Sweeteners"
  | "Fats & Oils"
  | "Dairy & Eggs"
  | "Grains, Rice & Pulses"
  | "Nuts & Seeds"
  | "Spices & Baking"
  | "Liquids & Sauces";

export type Ingredient = {
  id: string;
  name: string;
  group: IngredientGroup;
  gPerCup: number;
  aliases: string[];
  sourceNote: string;
};

/** 60 common global & South Asian kitchen ingredients (g per US cup = 236.59 ml). */
export const ingredients: Ingredient[] = [
  // Flours & Starches
  { id: "flour", name: "All-purpose flour (maida)", group: "Flours & Starches", gPerCup: 125, aliases: ["ap flour", "plain flour", "maida", "white flour"], sourceNote: "King Arthur / culinary standard (spooned)" },
  { id: "bread-flour", name: "Bread flour (strong flour)", group: "Flours & Starches", gPerCup: 130, aliases: ["strong flour", "high gluten flour"], sourceNote: "King Arthur Baking weight chart" },
  { id: "cake-flour", name: "Cake / pastry flour", group: "Flours & Starches", gPerCup: 114, aliases: ["pastry flour", "soft flour"], sourceNote: "King Arthur Baking weight chart" },
  { id: "wholewheat", name: "Whole wheat flour (atta / chakki)", group: "Flours & Starches", gPerCup: 120, aliases: ["atta", "wholemeal", "wheat flour", "chakki atta"], sourceNote: "USDA / South Asian culinary average" },
  { id: "self-raising", name: "Self-raising / self-rising flour", group: "Flours & Starches", gPerCup: 125, aliases: ["self rising flour"], sourceNote: "Culinary baking standard" },
  { id: "besan", name: "Besan (gram / chickpea flour)", group: "Flours & Starches", gPerCup: 105, aliases: ["gram flour", "chickpea flour", "garbanzo flour"], sourceNote: "USDA / culinary standard" },
  { id: "cornstarch", name: "Cornstarch / cornflour", group: "Flours & Starches", gPerCup: 128, aliases: ["cornflour", "corn starch"], sourceNote: "USDA FoodData Central" },
  { id: "cornmeal", name: "Cornmeal / makki atta", group: "Flours & Starches", gPerCup: 150, aliases: ["polenta", "makki atta", "maize meal"], sourceNote: "USDA FoodData Central" },
  { id: "almond-flour", name: "Almond flour (blanched, fine)", group: "Flours & Starches", gPerCup: 96, aliases: ["ground almonds", "almond meal"], sourceNote: "King Arthur Baking weight chart" },
  { id: "coconut-flour", name: "Coconut flour", group: "Flours & Starches", gPerCup: 112, aliases: ["coconut meal"], sourceNote: "USDA / culinary standard" },
  { id: "rice-flour", name: "Rice flour (chawal ka atta)", group: "Flours & Starches", gPerCup: 158, aliases: ["chawal atta", "white rice flour"], sourceNote: "USDA FoodData Central" },
  { id: "sooji", name: "Sooji / Rava (semolina)", group: "Flours & Starches", gPerCup: 167, aliases: ["semolina", "rava", "suji"], sourceNote: "USDA FoodData Central" },

  // Sugars & Sweeteners
  { id: "sugar", name: "Granulated white sugar", group: "Sugars & Sweeteners", gPerCup: 200, aliases: ["white sugar", "caster sugar", "cheeni", "sugar"], sourceNote: "USDA FoodData Central" },
  { id: "brown-sugar", name: "Brown sugar (packed)", group: "Sugars & Sweeteners", gPerCup: 220, aliases: ["light brown sugar", "dark brown sugar", "demerara"], sourceNote: "King Arthur Baking weight chart" },
  { id: "icing-sugar", name: "Powdered / icing sugar", group: "Sugars & Sweeteners", gPerCup: 120, aliases: ["confectioners sugar", "icing sugar", "powdered sugar"], sourceNote: "USDA FoodData Central" },
  { id: "jaggery", name: "Jaggery / Gur (grated, packed)", group: "Sugars & Sweeteners", gPerCup: 180, aliases: ["gur", "shakkar", "panela"], sourceNote: "South Asian culinary average" },
  { id: "honey", name: "Honey", group: "Sugars & Sweeteners", gPerCup: 340, aliases: ["shehad", "raw honey"], sourceNote: "USDA FoodData Central" },
  { id: "maple", name: "Maple syrup", group: "Sugars & Sweeteners", gPerCup: 322, aliases: ["pure maple syrup"], sourceNote: "USDA FoodData Central" },
  { id: "molasses", name: "Molasses / treacle", group: "Sugars & Sweeteners", gPerCup: 337, aliases: ["black treacle", "corn syrup", "golden syrup"], sourceNote: "USDA FoodData Central" },

  // Fats & Oils
  { id: "butter", name: "Butter", group: "Fats & Oils", gPerCup: 227, aliases: ["unsalted butter", "salted butter", "makkhan"], sourceNote: "USDA (2 US sticks = 226.8 g)" },
  { id: "ghee", name: "Ghee (clarified butter)", group: "Fats & Oils", gPerCup: 205, aliases: ["clarified butter", "desi ghee"], sourceNote: "USDA FoodData Central" },
  { id: "oil", name: "Vegetable / cooking oil", group: "Fats & Oils", gPerCup: 218, aliases: ["olive oil", "canola oil", "sunflower oil", "cooking oil"], sourceNote: "USDA FoodData Central" },
  { id: "coconut-oil", name: "Coconut oil (solid/melted)", group: "Fats & Oils", gPerCup: 218, aliases: ["virgin coconut oil"], sourceNote: "USDA FoodData Central" },
  { id: "peanut-butter", name: "Peanut butter", group: "Fats & Oils", gPerCup: 258, aliases: ["nut butter", "almond butter"], sourceNote: "USDA FoodData Central" },
  { id: "tahini", name: "Tahini (sesame paste)", group: "Fats & Oils", gPerCup: 240, aliases: ["sesame paste"], sourceNote: "USDA FoodData Central" },

  // Dairy & Eggs
  { id: "milk", name: "Whole milk", group: "Dairy & Eggs", gPerCup: 244, aliases: ["doodh", "skim milk", "2% milk"], sourceNote: "USDA FoodData Central" },
  { id: "buttermilk", name: "Buttermilk / Lassi (plain)", group: "Dairy & Eggs", gPerCup: 242, aliases: ["lassi", "chaas"], sourceNote: "USDA FoodData Central" },
  { id: "heavy-cream", name: "Heavy / whipping cream", group: "Dairy & Eggs", gPerCup: 238, aliases: ["double cream", "whipping cream", "malai"], sourceNote: "USDA FoodData Central" },
  { id: "sour-cream", name: "Sour cream / Crème fraîche", group: "Dairy & Eggs", gPerCup: 230, aliases: ["creme fraiche"], sourceNote: "USDA FoodData Central" },
  { id: "yogurt", name: "Yogurt / Dahi (plain)", group: "Dairy & Eggs", gPerCup: 245, aliases: ["dahi", "greek yogurt", "curd"], sourceNote: "USDA FoodData Central" },
  { id: "condensed-milk", name: "Sweetened condensed milk", group: "Dairy & Eggs", gPerCup: 306, aliases: ["condensed milk"], sourceNote: "USDA FoodData Central" },
  { id: "evaporated-milk", name: "Evaporated milk", group: "Dairy & Eggs", gPerCup: 252, aliases: ["evaporated milk"], sourceNote: "USDA FoodData Central" },
  { id: "cream-cheese", name: "Cream cheese", group: "Dairy & Eggs", gPerCup: 232, aliases: ["mascarpone"], sourceNote: "USDA FoodData Central" },
  { id: "shredded-cheese", name: "Cheddar / mozzarella (shredded)", group: "Dairy & Eggs", gPerCup: 113, aliases: ["grated cheese", "cheddar", "mozzarella"], sourceNote: "USDA FoodData Central" },
  { id: "milk-powder", name: "Dry milk powder (khoya/nido)", group: "Dairy & Eggs", gPerCup: 128, aliases: ["milk powder", "skim milk powder"], sourceNote: "USDA FoodData Central" },

  // Grains, Rice & Pulses
  { id: "rice", name: "White rice (uncooked)", group: "Grains, Rice & Pulses", gPerCup: 185, aliases: ["chawal", "long grain rice", "jasmine rice"], sourceNote: "USDA FoodData Central" },
  { id: "basmati", name: "Basmati rice (uncooked)", group: "Grains, Rice & Pulses", gPerCup: 190, aliases: ["basmati", "sella rice"], sourceNote: "South Asian culinary standard" },
  { id: "cooked-rice", name: "Cooked rice", group: "Grains, Rice & Pulses", gPerCup: 158, aliases: ["steamed rice"], sourceNote: "USDA FoodData Central" },
  { id: "oats", name: "Rolled oats (old-fashioned)", group: "Grains, Rice & Pulses", gPerCup: 90, aliases: ["oatmeal", "porridge oats"], sourceNote: "King Arthur / Quaker standard" },
  { id: "quinoa", name: "Quinoa (uncooked)", group: "Grains, Rice & Pulses", gPerCup: 170, aliases: ["dry quinoa"], sourceNote: "USDA FoodData Central" },
  { id: "daal-masoor", name: "Masoor / Moong daal (split lentils)", group: "Grains, Rice & Pulses", gPerCup: 192, aliases: ["daal", "dal", "red lentils", "moong dal", "masoor dal"], sourceNote: "USDA FoodData Central (dry lentils)" },
  { id: "chana-dal", name: "Chana daal (split chickpeas)", group: "Grains, Rice & Pulses", gPerCup: 200, aliases: ["chana dal", "bengal gram"], sourceNote: "USDA / culinary average" },
  { id: "chana", name: "Kabuli chana (dry chickpeas)", group: "Grains, Rice & Pulses", gPerCup: 200, aliases: ["chickpeas", "garbanzo beans", "safed chana"], sourceNote: "USDA FoodData Central" },
  { id: "breadcrumbs", name: "Breadcrumbs (dry)", group: "Grains, Rice & Pulses", gPerCup: 108, aliases: ["panko", "bread crumbs"], sourceNote: "USDA FoodData Central" },

  // Nuts & Seeds
  { id: "almonds", name: "Almonds (whole, shelled)", group: "Nuts & Seeds", gPerCup: 143, aliases: ["badam", "whole almonds"], sourceNote: "USDA FoodData Central" },
  { id: "walnuts", name: "Walnuts (chopped)", group: "Nuts & Seeds", gPerCup: 120, aliases: ["akhrot", "chopped nuts", "pecans"], sourceNote: "USDA FoodData Central" },
  { id: "cashews", name: "Cashews / Pistachios (whole)", group: "Nuts & Seeds", gPerCup: 130, aliases: ["kaju", "pista", "pistachios"], sourceNote: "USDA FoodData Central" },
  { id: "raisins", name: "Raisins / Sultanas (kishmish)", group: "Nuts & Seeds", gPerCup: 145, aliases: ["kishmish", "sultanas", "dried cranberries"], sourceNote: "USDA FoodData Central" },
  { id: "shredded-coconut", name: "Desiccated / shredded coconut", group: "Nuts & Seeds", gPerCup: 85, aliases: ["coconut flakes", "nariyal"], sourceNote: "USDA FoodData Central" },
  { id: "chia-seeds", name: "Chia / Flax / Sesame seeds", group: "Nuts & Seeds", gPerCup: 150, aliases: ["til", "flaxseed", "sesame seeds"], sourceNote: "USDA FoodData Central" },
  { id: "choc-chips", name: "Chocolate chips", group: "Nuts & Seeds", gPerCup: 170, aliases: ["chocolate chunks", "semi-sweet chips"], sourceNote: "King Arthur Baking weight chart" },

  // Spices & Baking
  { id: "cocoa", name: "Cocoa powder (unsweetened)", group: "Spices & Baking", gPerCup: 85, aliases: ["dutch cocoa", "cacao powder"], sourceNote: "King Arthur Baking weight chart" },
  { id: "salt", name: "Table salt (fine)", group: "Spices & Baking", gPerCup: 288, aliases: ["namak", "fine sea salt"], sourceNote: "USDA FoodData Central" },
  { id: "kosher-salt", name: "Kosher salt (coarse)", group: "Spices & Baking", gPerCup: 220, aliases: ["coarse salt", "sea salt flakes"], sourceNote: "Culinary standard (Morton/Diamond avg)" },
  { id: "baking-powder", name: "Baking powder", group: "Spices & Baking", gPerCup: 220, aliases: ["baking soda"], sourceNote: "USDA FoodData Central" },
  { id: "yeast", name: "Instant / active dry yeast", group: "Spices & Baking", gPerCup: 150, aliases: ["dry yeast", "khameer"], sourceNote: "Red Star / SAF weight guide" },
  { id: "ground-spices", name: "Ground spices (cinnamon, cumin, turmeric)", group: "Spices & Baking", gPerCup: 115, aliases: ["haldi", "jeera", "cinnamon", "chili powder", "garam masala"], sourceNote: "USDA FoodData Central average" },

  // Liquids & Sauces
  { id: "water", name: "Water / generic liquid", group: "Liquids & Sauces", gPerCup: 236.59, aliases: ["paani", "broth", "stock", "coffee", "tea"], sourceNote: "SI 1 g/ml × 236.588 ml US cup" },
  { id: "tomato-paste", name: "Tomato paste / puree", group: "Liquids & Sauces", gPerCup: 262, aliases: ["tomato puree", "passata"], sourceNote: "USDA FoodData Central" },
  { id: "soy-sauce", name: "Soy sauce / Vinegar", group: "Liquids & Sauces", gPerCup: 255, aliases: ["vinegar", "sirka", "lemon juice"], sourceNote: "USDA FoodData Central" },
];

export type IngredientOptions = {
  flourMethod?: "spooned" | "scooped";
  brownSugarMode?: "packed" | "loose";
};

export function findIngredient(id: string): Ingredient | undefined {
  return ingredients.find((i) => i.id === id);
}

/** Grams per ml for an ingredient. Returns NaN if ingredientId is unknown (never silently falls back to water). */
export function ingredientGPerMl(ingredientId: string, opts: IngredientOptions = {}): number {
  const ing = findIngredient(ingredientId);
  if (!ing) return NaN;
  let gPerCup = ing.gPerCup;
  if (ing.group === "Flours & Starches" && opts.flourMethod === "scooped") {
    gPerCup *= 140 / 125; // +12% for scooped/un-sifted flour
  }
  if (ing.id === "brown-sugar" && opts.brownSugarMode === "loose") {
    gPerCup = 145;
  }
  return gPerCup / US_CUP_ML;
}

/** Volume amount -> weight in the chosen weight unit. Returns NaN for unknown IDs or negative amounts. */
export function volumeToWeight(
  amount: number,
  volumeId: string,
  ingredientId: string,
  weightId: string,
  cupStd: CupStandardId = "us",
  tbspStd: TbspStandardId = "us",
  opts: IngredientOptions = {},
): number {
  if (!Number.isFinite(amount) || amount < 0) return NaN;
  const gPerMl = ingredientGPerMl(ingredientId, opts);
  const vol = getVolumeUnits(cupStd, tbspStd).find((v) => v.id === volumeId);
  const wt = weights.find((w) => w.id === weightId);
  if (!Number.isFinite(gPerMl) || !vol || !wt) return NaN;
  return (amount * vol.ml * gPerMl) / wt.g;
}

/** Weight amount -> volume in the chosen volume unit. Returns NaN for unknown IDs or negative amounts. */
export function weightToVolume(
  amount: number,
  weightId: string,
  ingredientId: string,
  volumeId: string,
  cupStd: CupStandardId = "us",
  tbspStd: TbspStandardId = "us",
  opts: IngredientOptions = {},
): number {
  if (!Number.isFinite(amount) || amount < 0) return NaN;
  const gPerMl = ingredientGPerMl(ingredientId, opts);
  const vol = getVolumeUnits(cupStd, tbspStd).find((v) => v.id === volumeId);
  const wt = weights.find((w) => w.id === weightId);
  if (!Number.isFinite(gPerMl) || gPerMl <= 0 || !vol || !wt) return NaN;
  return (amount * wt.g) / gPerMl / vol.ml;
}

const UNICODE_FRACTIONS: Record<string, number> = {
  "½": 1 / 2,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "¼": 1 / 4,
  "¾": 3 / 4,
  "⅕": 1 / 5,
  "⅖": 2 / 5,
  "⅗": 3 / 5,
  "⅘": 4 / 5,
  "⅙": 1 / 6,
  "⅚": 5 / 6,
  "⅛": 1 / 8,
  "⅜": 3 / 8,
  "⅝": 5 / 8,
  "⅞": 7 / 8,
};

/**
 * Parses decimal or fraction kitchen quantities:
 * "1 1/2" -> 1.5, "⅓" -> 1/3, "2¾" -> 2.75, "1,5" -> 1.5, "1/0" -> NaN.
 */
export function parseKitchenAmount(raw: string): number {
  let s = raw.trim().toLowerCase();
  if (!s) return NaN;
  if (s === "pinch") return 1 / 16; // in tsp terms if caller treats pinch, though usually handled in recipe parser
  if (s === "dash") return 1 / 8;

  // Replace unicode fraction characters with " n/d"
  for (const [glyph, val] of Object.entries(UNICODE_FRACTIONS)) {
    if (s.includes(glyph)) {
      const rest = s.replace(glyph, "").trim();
      const whole = rest === "" ? 0 : Number(rest.replace(",", "."));
      return Number.isFinite(whole) && whole >= 0 ? whole + val : NaN;
    }
  }

  // Mixed fraction like "1 1/2" or "1-1/2"
  const mixed = s.match(/^(\d+)\s*[-\s]\s*(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (den === 0) return NaN;
    return whole + num / den;
  }

  // Simple fraction like "3/4"
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (den === 0) return NaN;
    return num / den;
  }

  // Decimal comma without dot
  if (/^[-+]?\d+,\d+$/.test(s)) {
    s = s.replace(",", ".");
  } else {
    s = s.replace(/,/g, "");
  }

  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

const KITCHEN_FRACTIONS: Array<{ val: number; glyph: string }> = [
  { val: 1 / 8, glyph: "⅛" },
  { val: 1 / 4, glyph: "¼" },
  { val: 1 / 3, glyph: "⅓" },
  { val: 3 / 8, glyph: "⅜" },
  { val: 1 / 2, glyph: "½" },
  { val: 5 / 8, glyph: "⅝" },
  { val: 2 / 3, glyph: "⅔" },
  { val: 3 / 4, glyph: "¾" },
  { val: 7 / 8, glyph: "⅞" },
];

/**
 * Formats a positive kitchen quantity to nearest standard fraction (⅛, ¼, ⅓, ½, ⅔, ¾)
 * e.g. 1.5 -> "1 ½", 0.333 -> "⅓".
 */
export function formatKitchenFraction(value: number, unitHint?: string): string {
  if (!Number.isFinite(value) || value < 0) return "—";
  if (value === 0) return "0";
  if (unitHint === "tsp" && value < 1 / 16) return "< ⅛ tsp";
  if (value < 0.0625) return "< ⅛";

  let whole = Math.floor(value);
  const rem = value - whole;

  let bestGlyph = "";
  let bestDiff = rem; // diff to 0

  // Check rounding up to next whole integer
  if (1 - rem < bestDiff) {
    bestDiff = 1 - rem;
    bestGlyph = "__UP__";
  }

  for (const f of KITCHEN_FRACTIONS) {
    const diff = Math.abs(rem - f.val);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestGlyph = f.glyph;
    }
  }

  if (bestGlyph === "__UP__") {
    whole += 1;
    bestGlyph = "";
  }

  if (whole === 0) return bestGlyph || "0";
  return bestGlyph ? `${whole} ${bestGlyph}` : String(whole);
}

export type ParsedRecipeLine = {
  raw: string;
  status: "ok" | "weight-only" | "unmatched";
  quantity: number | null;
  scaledQuantity: number | null;
  unitLabel: string;
  unitKind: "volume" | "weight" | "count" | "unknown";
  ingredient: Ingredient | null;
  grams: number | null;
  oz: number | null;
  note?: string;
};

const UNIT_TOKEN_MAP: Array<{ pattern: RegExp; kind: "volume" | "weight" | "count"; id: string; label: string }> = [
  { pattern: /^(metric\s+cups?|mcups?)$/i, kind: "volume", id: "mcup", label: "metric cup" },
  { pattern: /^(cups?|c)$/i, kind: "volume", id: "cup", label: "cup" },
  { pattern: /^(tablespoons?|tbsp|tbs|T)$/i, kind: "volume", id: "tbsp", label: "tbsp" },
  { pattern: /^(teaspoons?|tsp|t)$/i, kind: "volume", id: "tsp", label: "tsp" },
  { pattern: /^(fl\.?\s*oz|fluid\s+ounces?)$/i, kind: "volume", id: "floz", label: "fl oz" },
  { pattern: /^(ml|millilitres?|milliliters?)$/i, kind: "volume", id: "ml", label: "ml" },
  { pattern: /^(l|litres?|liters?)$/i, kind: "volume", id: "l", label: "L" },
  { pattern: /^(sticks?)$/i, kind: "volume", id: "stick", label: "stick" },
  { pattern: /^(g|grams?|gm)$/i, kind: "weight", id: "g", label: "g" },
  { pattern: /^(kg|kilograms?)$/i, kind: "weight", id: "kg", label: "kg" },
  { pattern: /^(oz|ounces?)$/i, kind: "weight", id: "oz", label: "oz" },
  { pattern: /^(lb|lbs|pounds?)$/i, kind: "weight", id: "lb", label: "lb" },
  { pattern: /^(tolas?)$/i, kind: "weight", id: "tola", label: "tola" },
  { pattern: /^(pao)$/i, kind: "weight", id: "pao", label: "pao" },
  { pattern: /^(pinch(?:es)?|dash(?:es)?)$/i, kind: "volume", id: "tsp", label: "pinch" },
];

export function matchIngredientByText(text: string): Ingredient | null {
  const cleaned = text
    .toLowerCase()
    .replace(/^of\s+/, "")
    .replace(/,.*$/, "")
    .trim();
  if (!cleaned) return null;

  // 1. Exact id or alias match
  for (const ing of ingredients) {
    if (ing.id === cleaned || ing.name.toLowerCase() === cleaned) return ing;
    if (ing.aliases.some((a) => a.toLowerCase() === cleaned)) return ing;
  }

  // 2. Substring match (prefer longest alias/name match)
  let best: { ing: Ingredient; len: number } | null = null;
  for (const ing of ingredients) {
    const candidates = [ing.name.toLowerCase(), ...ing.aliases.map((a) => a.toLowerCase())];
    for (const cand of candidates) {
      if (cleaned.includes(cand) || cand.includes(cleaned)) {
        if (!best || cand.length > best.len) {
          best = { ing, len: cand.length };
        }
      }
    }
  }
  return best ? best.ing : null;
}

/** Parses a multi-line ingredient list and converts/scales each line. */
export function parseRecipeLines(
  text: string,
  scale = 1,
  cupStd: CupStandardId = "us",
  tbspStd: TbspStandardId = "us",
  opts: IngredientOptions = {},
): ParsedRecipeLine[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((raw) => {
    // Handle leading pinch/dash of ingredient
    const pinchMatch = raw.match(/^(pinch|dash)\s+(?:of\s+)?(.+)$/i);
    if (pinchMatch) {
      const qty = pinchMatch[1].toLowerCase() === "pinch" ? 1 / 16 : 1 / 8;
      const scaled = qty * scale;
      const ing = matchIngredientByText(pinchMatch[2]);
      if (!ing) {
        return {
          raw,
          status: "unmatched",
          quantity: qty,
          scaledQuantity: scaled,
          unitLabel: pinchMatch[1].toLowerCase(),
          unitKind: "volume",
          ingredient: null,
          grams: null,
          oz: null,
          note: "Unknown ingredient — scaled volume only",
        };
      }
      const grams = volumeToWeight(scaled, "tsp", ing.id, "g", cupStd, tbspStd, opts);
      return {
        raw,
        status: "ok",
        quantity: qty,
        scaledQuantity: scaled,
        unitLabel: "tsp",
        unitKind: "volume",
        ingredient: ing,
        grams,
        oz: grams / 28.349523125,
      };
    }

    // Extract leading numeric/fraction quantity
    const qtyMatch = raw.match(
      /^(\d+\s+\d+\/\d+|\d+\/\d+|\d*\s*[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|\d+(?:[.,]\d+)?)\s+(.+)$/,
    );
    if (!qtyMatch) {
      return {
        raw,
        status: "unmatched",
        quantity: null,
        scaledQuantity: null,
        unitLabel: "",
        unitKind: "unknown",
        ingredient: null,
        grams: null,
        oz: null,
        note: "Could not read leading quantity",
      };
    }

    const qty = parseKitchenAmount(qtyMatch[1]);
    if (!Number.isFinite(qty) || qty < 0) {
      return {
        raw,
        status: "unmatched",
        quantity: null,
        scaledQuantity: null,
        unitLabel: "",
        unitKind: "unknown",
        ingredient: null,
        grams: null,
        oz: null,
        note: "Invalid fraction or number",
      };
    }

    const rest = qtyMatch[2].trim();
    const scaled = qty * scale;

    // Check two-word unit ("fl oz", "metric cup") then single-word unit
    const words = rest.split(/\s+/);
    let matchedUnit: (typeof UNIT_TOKEN_MAP)[number] | undefined;
    let ingText = rest;

    if (words.length >= 2) {
      const two = `${words[0]} ${words[1]}`;
      matchedUnit = UNIT_TOKEN_MAP.find((u) => u.pattern.test(two));
      if (matchedUnit) ingText = words.slice(2).join(" ");
    }
    if (!matchedUnit && words.length >= 1) {
      matchedUnit = UNIT_TOKEN_MAP.find((u) => u.pattern.test(words[0]));
      if (matchedUnit) ingText = words.slice(1).join(" ");
    }

    if (!matchedUnit) {
      return {
        raw,
        status: "unmatched",
        quantity: qty,
        scaledQuantity: scaled,
        unitLabel: "count",
        unitKind: "count",
        ingredient: matchIngredientByText(rest),
        grams: null,
        oz: null,
        note: "Count / non-standard unit — quantity scaled",
      };
    }

    const ing = matchIngredientByText(ingText);
    if (matchedUnit.kind === "weight") {
      const w = weights.find((x) => x.id === matchedUnit.id);
      const grams = w ? scaled * w.g : null;
      return {
        raw,
        status: "weight-only",
        quantity: qty,
        scaledQuantity: scaled,
        unitLabel: matchedUnit.label,
        unitKind: "weight",
        ingredient: ing,
        grams,
        oz: grams !== null ? grams / 28.349523125 : null,
      };
    }

    if (!ing) {
      return {
        raw,
        status: "unmatched",
        quantity: qty,
        scaledQuantity: scaled,
        unitLabel: matchedUnit.label,
        unitKind: "volume",
        ingredient: null,
        grams: null,
        oz: null,
        note: `Ingredient "${ingText}" not in table`,
      };
    }

    const grams = volumeToWeight(scaled, matchedUnit.id, ing.id, "g", cupStd, tbspStd, opts);
    return {
      raw,
      status: "ok",
      quantity: qty,
      scaledQuantity: scaled,
      unitLabel: matchedUnit.label,
      unitKind: "volume",
      ingredient: ing,
      grams,
      oz: grams / 28.349523125,
    };
  });
}

// Re-export pan helpers for backwards compatibility with any existing imports
export { panArea, panScale, type Pan, type PanShape } from "./pans.ts";
