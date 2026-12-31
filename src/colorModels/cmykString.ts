import { RgbaColor } from "../types";
import { clampCmyka, cmykaToRgba, rgbaToCmyka, roundCmyka } from "./cmyk";

// The legacy syntax takes plain numbers only, and no alpha. The empty groups stand in for `%`,
// so that both matchers number their groups the same way
// device-cmyk( <number>#{4} )
const commaCmykMatcher = /^device-cmyk\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)()\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)()\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)()\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)\s*\)$/i;

// The modern CSS Color 5 syntax, where any value may be `none` (a missing component, read as 0)
// device-cmyk( [ <number> | <percentage> | none ]{4} [ / [ <alpha-value> | none ] ]? )
const cmykMatcher = /^device-cmyk\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s*)?\)$/i;

/**
 * Parses a valid CMYK CSS color function/string
 * https://www.w3.org/TR/css-color-4/#device-cmyk
 */
export const parseCmykaString = (input: string): RgbaColor | null => {
  const match = cmykMatcher.exec(input) || commaCmykMatcher.exec(input);

  if (!match) return null;

  const cmyka = clampCmyka({
    c: Number(match[1]) * (match[2] ? 1 : 100),
    m: Number(match[3]) * (match[4] ? 1 : 100),
    y: Number(match[5]) * (match[6] ? 1 : 100),
    k: Number(match[7]) * (match[8] ? 1 : 100),
    a: match[9] === undefined ? 1 : Number(match[9]) / (match[10] ? 100 : 1),
  });

  return cmykaToRgba(cmyka);
};

export function rgbaToCmykaString(rgb: RgbaColor): string {
  const { c, m, y, k, a } = roundCmyka(rgbaToCmyka(rgb));

  return a < 1
    ? `device-cmyk(${c}% ${m}% ${y}% ${k}% / ${a})`
    : `device-cmyk(${c}% ${m}% ${y}% ${k}%)`;
}
