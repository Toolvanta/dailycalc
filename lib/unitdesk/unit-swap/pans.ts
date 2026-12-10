// Baking pan geometry, presets, depth-aware volume scaling, and egg rounding.

export type PanShape = "round" | "square" | "rectangle" | "bundt" | "loaf" | "muffin";
export type PanUnit = "in" | "cm";

export type Pan = {
  shape: PanShape;
  /** Diameter (round / outer bundt / muffin cup), side (square), or top length (rectangle / loaf). */
  a: number;
  /** Width (rectangle / top loaf), inner tube diameter (bundt), or cup count (muffin). */
  b?: number;
  /** Optional bottom length (sloped loaf). Defaults to a. */
  bottomA?: number;
  /** Optional bottom width (sloped loaf). Defaults to b. */
  bottomB?: number;
  /** Optional pan depth (for volume scaling). */
  depth?: number;
  unit?: PanUnit;
};

const IN_TO_CM = 2.54;

/** Converts a pan to centimetres for cross-unit comparison. */
export function panToCm(p: Pan): Pan {
  if ((p.unit ?? "in") === "cm") return p;
  const k = IN_TO_CM;
  return {
    ...p,
    a: p.a * k,
    b: p.shape === "muffin" ? p.b : p.b !== undefined ? p.b * k : undefined,
    bottomA: p.bottomA !== undefined ? p.bottomA * k : undefined,
    bottomB: p.bottomB !== undefined ? p.bottomB * k : undefined,
    depth: p.depth !== undefined ? p.depth * k : undefined,
    unit: "cm",
  };
}

/** Validates pan dimensions and returns an error string or null. */
export function validatePan(p: Pan): string | null {
  if (!Number.isFinite(p.a) || p.a <= 0) return "Primary dimension must be greater than 0.";
  if (p.shape === "rectangle") {
    if (!Number.isFinite(p.b) || (p.b ?? 0) <= 0) return "Width must be greater than 0.";
  }
  if (p.shape === "bundt") {
    if (!Number.isFinite(p.b) || (p.b ?? 0) <= 0) return "Inner tube diameter must be greater than 0.";
    if ((p.b ?? 0) >= p.a) return "Inner tube diameter must be smaller than outer diameter.";
  }
  if (p.shape === "loaf") {
    if (!Number.isFinite(p.b) || (p.b ?? 0) <= 0) return "Loaf width must be greater than 0.";
    if (p.bottomA !== undefined && (!Number.isFinite(p.bottomA) || p.bottomA <= 0)) {
      return "Bottom length must be greater than 0.";
    }
    if (p.bottomB !== undefined && (!Number.isFinite(p.bottomB) || p.bottomB <= 0)) {
      return "Bottom width must be greater than 0.";
    }
  }
  if (p.shape === "muffin") {
    if (!Number.isFinite(p.b) || (p.b ?? 0) <= 0) return "Number of muffin cups must be greater than 0.";
  }
  if (p.depth !== undefined && (!Number.isFinite(p.depth) || p.depth <= 0)) {
    return "Pan depth must be greater than 0.";
  }
  return null;
}

/**
 * Pan base/average area in the pan's own unit squared (or cm² if converted first).
 * - round: π (a/2)²
 * - square: a²
 * - rectangle: a × b
 * - bundt: π ((a/2)² - (b/2)²)
 * - loaf (sloped-wall average): ((a × b) + (bottomA × bottomB)) / 2
 * - muffin: b × π (a/2)² where a = cup diameter, b = cup count
 */
export function panArea(p: Pan): number {
  if (validatePan(p)) return NaN;
  if (p.shape === "round") return Math.PI * (p.a / 2) ** 2;
  if (p.shape === "square") return p.a * p.a;
  if (p.shape === "rectangle") return p.a * (p.b ?? 0);
  if (p.shape === "bundt") return Math.PI * ((p.a / 2) ** 2 - ((p.b ?? 0) / 2) ** 2);
  if (p.shape === "loaf") {
    const top = p.a * (p.b ?? 0);
    const bot = (p.bottomA ?? p.a) * (p.bottomB ?? p.b ?? 0);
    return (top + bot) / 2;
  }
  // muffin
  return (p.b ?? 0) * Math.PI * (p.a / 2) ** 2;
}

/**
 * Pan volume in cubic units (uses frustum formula for sloped loaf when bottom dimensions differ).
 */
export function panVolume(p: Pan): number {
  if (p.depth === undefined || p.depth <= 0) return NaN;
  if (validatePan(p)) return NaN;
  if (p.shape === "loaf" && (p.bottomA !== undefined || p.bottomB !== undefined)) {
    const a1 = p.a * (p.b ?? 0);
    const a2 = (p.bottomA ?? p.a) * (p.bottomB ?? p.b ?? 0);
    return (p.depth / 3) * (a1 + a2 + Math.sqrt(a1 * a2));
  }
  return panArea(p) * p.depth;
}

/**
 * Recipe multiplier to fill the target pan.
 * Uses volume ratio when both pans have valid depth and `useDepth` is true; otherwise uses area ratio.
 */
export function panScale(from: Pan, to: Pan, useDepth = false): number {
  const fromCm = panToCm(from);
  const toCm = panToCm(to);
  if (useDepth && fromCm.depth && toCm.depth) {
    return panVolume(toCm) / panVolume(fromCm);
  }
  return panArea(toCm) / panArea(fromCm);
}

export type PanPreset = {
  id: string;
  label: string;
  pan: Pan;
};

export const PAN_PRESETS: PanPreset[] = [
  { id: "9x13-in", label: "9×13 in Rectangle (standard sheet/brownie)", pan: { shape: "rectangle", a: 13, b: 9, depth: 2, unit: "in" } },
  { id: "8x8-in", label: "8×8 in Square", pan: { shape: "square", a: 8, depth: 2, unit: "in" } },
  { id: "9x9-in", label: "9×9 in Square", pan: { shape: "square", a: 9, depth: 2, unit: "in" } },
  { id: "8-round-in", label: "8 in Round cake pan", pan: { shape: "round", a: 8, depth: 2, unit: "in" } },
  { id: "9-round-in", label: "9 in Round cake pan", pan: { shape: "round", a: 9, depth: 2, unit: "in" } },
  { id: "20-spring-cm", label: "20 cm Round / Springform", pan: { shape: "round", a: 20, depth: 6.5, unit: "cm" } },
  { id: "23-spring-cm", label: "23 cm Round / Springform", pan: { shape: "round", a: 23, depth: 6.5, unit: "cm" } },
  { id: "26-spring-cm", label: "26 cm Round / Springform", pan: { shape: "round", a: 26, depth: 6.5, unit: "cm" } },
  { id: "9x5-loaf-in", label: "9×5 in (900 g) Loaf pan", pan: { shape: "loaf", a: 9, b: 5, bottomA: 8, bottomB: 4, depth: 2.75, unit: "in" } },
  { id: "8.5x4.5-loaf-in", label: "8.5×4.5 in (450 g) Loaf pan", pan: { shape: "loaf", a: 8.5, b: 4.5, bottomA: 7.75, bottomB: 3.75, depth: 2.5, unit: "in" } },
  { id: "10-bundt-in", label: "10 in Bundt / Tube pan (3.5 in tube)", pan: { shape: "bundt", a: 10, b: 3.5, depth: 3.5, unit: "in" } },
  { id: "half-sheet-in", label: "Half-sheet pan (18×13 in)", pan: { shape: "rectangle", a: 18, b: 13, depth: 1, unit: "in" } },
  { id: "quarter-sheet-in", label: "Quarter-sheet pan (13×9 in)", pan: { shape: "rectangle", a: 13, b: 9, depth: 1, unit: "in" } },
  { id: "12-muffin-in", label: "12-cup Standard Muffin Tin (2.75 in cups)", pan: { shape: "muffin", a: 2.75, b: 12, depth: 1.25, unit: "in" } },
  { id: "6-jumbo-muffin-in", label: "6-cup Jumbo Muffin Tin (3.5 in cups)", pan: { shape: "muffin", a: 3.5, b: 6, depth: 1.75, unit: "in" } },
];

/** Converts a fractional scaled egg count into practical kitchen guidance. */
export function roundEggsHelper(scaledEggs: number): string {
  if (!Number.isFinite(scaledEggs) || scaledEggs <= 0) return "Enter a positive egg count";
  const whole = Math.floor(scaledEggs);
  const frac = scaledEggs - whole;

  if (frac < 0.15) {
    return whole === 0
      ? "1 tbsp beaten egg (about ¼ large egg)"
      : `${whole} large egg${whole === 1 ? "" : "s"}`;
  }
  if (frac <= 0.37) {
    return whole === 0
      ? "1½ tbsp beaten egg (or 1 egg white)"
      : `${whole} large egg${whole === 1 ? "" : "s"} + 1½ tbsp beaten egg (or ${whole + 1} medium eggs)`;
  }
  if (frac <= 0.65) {
    return whole === 0
      ? "1 small egg (or 1 yolk + 1 tbsp white)"
      : `${whole} large egg${whole === 1 ? "" : "s"} + 1 yolk (or ${whole + 1} small/medium eggs)`;
  }
  if (frac <= 0.85) {
    return `${whole + 1} medium eggs (or ${whole} large + 2½ tbsp beaten egg)`;
  }
  return `${whole + 1} large eggs`;
}

export type DepthGuidance = {
  level: "same" | "shallower" | "deeper";
  summary: string;
  tip: string;
};

/** Evaluates batter depth change when scaling by area or volume. */
export function getDepthGuidance(from: Pan, to: Pan, useDepth: boolean): DepthGuidance {
  const fromCm = panToCm(from);
  const toCm = panToCm(to);
  if (!fromCm.depth || !toCm.depth) {
    return {
      level: "same",
      summary: "Area-only scaling keeps the batter at the same depth if both pans are filled to the same height.",
      tip: "Start checking for doneness 5 minutes early when switching pan shapes.",
    };
  }
  if (useDepth) {
    const ratio = toCm.depth / fromCm.depth;
    if (ratio < 0.8) {
      return {
        level: "shallower",
        summary: `Your pan is shallower (${Math.round(ratio * 100)}% of original depth).`,
        tip: "Batter will bake faster — check 10–25% earlier and keep the oven temperature the same.",
      };
    }
    if (ratio > 1.25) {
      return {
        level: "deeper",
        summary: `Your pan is deeper (${Math.round(ratio * 100)}% of original depth).`,
        tip: "Lower oven temperature by ~10–15 °C (25 °F) and extend baking time so the centre cooks before the edges burn.",
      };
    }
  }
  return {
    level: "same",
    summary: "Pan depth is similar to the recipe pan.",
    tip: "Keep the same oven temperature; test with a toothpick near the original baking time.",
  };
}
