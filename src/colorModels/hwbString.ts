import { parseHue } from "../helpers";
import { RgbaColor } from "../types";
import { clampHwba, rgbaToHwba, hwbaToRgba, roundHwba } from "./hwb";

// The only valid HWB syntax (whiteness and blackness may be plain numbers: 20 = 20%), where any
// value may be `none` (a missing component, read as 0)
// hwb( [ <hue> | none ] [ <percentage> | <number> | none ]{2} [ / [ <alpha-value> | none ] ]? )
const hwbaMatcher = /^hwb\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:(deg|rad|grad|turn)(?=[\s+.])|(?=[\s+-]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:%|(?=[\s+-]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))%?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(%)?\s*)?\)$/i;

/**
 * Parses a valid HWB[A] CSS color function/string
 * https://www.w3.org/TR/css-color-4/#the-hwb-notation
 */
export const parseHwbaString = (input: string): RgbaColor | null => {
  const match = hwbaMatcher.exec(input);

  if (!match) return null;

  const hwba = clampHwba({
    h: parseHue(match[1], match[2]),
    w: Number(match[3]),
    b: Number(match[4]),
    a: match[5] === undefined ? 1 : Number(match[5]) / (match[6] ? 100 : 1),
  });

  return hwbaToRgba(hwba);
};

export const rgbaToHwbaString = (rgba: RgbaColor): string => {
  const { h, w, b, a } = roundHwba(rgbaToHwba(rgba));
  return a < 1 ? `hwb(${h} ${w}% ${b}% / ${a})` : `hwb(${h} ${w}% ${b}%)`;
};
