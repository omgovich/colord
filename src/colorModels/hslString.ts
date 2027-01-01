import { parseHue } from "../helpers";
import { RgbaColor } from "../types";
import { clampHsla, rgbaToHsla, hslaToRgba, roundHsla } from "./hsl";

// Functional syntax
// hsl( <hue>, <percentage>, <percentage>, <alpha-value>? )
const commaHslaMatcher = /^hsla?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(deg|rad|grad|turn)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)\s*(?:,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i;

// Whitespace syntax (saturation and lightness may be plain numbers: 50 = 50%), where any value
// may be `none` (a missing component, read as 0)
// hsl( [ <hue> | none ] [ <percentage> | <number> | none ]{2} [ / <alpha-value> ]? )
const spaceHslaMatcher = /^hsla?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:(deg|rad|grad|turn)(?=[\s+.])|(?=[\s+-]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:(%)|(?=[\s+-]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(%)?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(%)?\s*)?\)$/i;

/**
 * Parses a valid HSL[A] CSS color function/string
 * https://www.w3.org/TR/css-color-4/#the-hsl-notation
 */
export const parseHslaString = (input: string): RgbaColor | null => {
  const match = commaHslaMatcher.exec(input) || spaceHslaMatcher.exec(input);

  if (!match) return null;

  const hsla = clampHsla({
    h: parseHue(match[1], match[2]),
    s: Number(match[3]),
    l: Number(match[5]),
    a: match[7] ? Number(match[7]) / (match[8] ? 100 : 1) : 1,
  });

  return hslaToRgba(hsla);
};

export const rgbaToHslaString = (rgba: RgbaColor): string => {
  const { h, s, l, a } = roundHsla(rgbaToHsla(rgba));
  return a < 1 ? `hsla(${h}, ${s}%, ${l}%, ${a})` : `hsl(${h}, ${s}%, ${l}%)`;
};
