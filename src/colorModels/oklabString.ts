import { RgbaColor } from "../types";
import { clampOklaba, oklabaToRgba, rgbaToOklaba, roundOklaba } from "./oklab";

// The only valid OKLab syntax (modern space-separated form; no legacy comma form exists)
// oklab() = oklab( [<percentage> | <number> | none]{3} [ / [<alpha-value> | none] ]? )
// 100% equals 1 for lightness and 0.4 for both axes. `none` is a missing component, read as 0
const oklabaMatcher = /^oklab\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:(%)|(?=[\s+-]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:(%)|(?=[\s+-]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(%)?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(%)?\s*)?\)$/i;

/**
 * Parses a valid OKLab CSS color function/string
 * https://www.w3.org/TR/css-color-4/#specifying-oklab-oklch
 */
export const parseOklabaString = (input: string): RgbaColor | null => {
  const match = oklabaMatcher.exec(input);

  if (!match) return null;

  const laba = clampOklaba({
    l: Number(match[1]) / (match[2] ? 100 : 1),
    // The axes are not clamped, so the NaN of `none` is turned into 0 here
    a: (Number(match[3]) || 0) * (match[4] ? 0.004 : 1),
    b: (Number(match[5]) || 0) * (match[6] ? 0.004 : 1),
    alpha: match[7] === undefined ? 1 : Number(match[7]) / (match[8] ? 100 : 1),
    ok: true,
  });

  return oklabaToRgba(laba);
};

export const rgbaToOklabaString = (rgba: RgbaColor): string => {
  const { l, a, b, alpha } = roundOklaba(rgbaToOklaba(rgba));
  return alpha < 1 ? `oklab(${l} ${a} ${b} / ${alpha})` : `oklab(${l} ${a} ${b})`;
};
