import { RgbaColor } from "../types";
import { roundRgba, clampRgba } from "./rgb";

// Functional syntax
// rgb( <percentage>#{3} , <alpha-value>? )
// rgb( <number>#{3} , <alpha-value>? )
const commaRgbaMatcher = /^rgba?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*(?:,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i;

// Whitespace syntax, where a channel or the alpha may be `none` (a missing component, read as 0
// and never with a unit: the lookahead rejects `none%`). `color(srgb ...)` is the same, but its
// plain numbers go from 0 to 1.
// The space after a percentage or before a sign is optional: `rgb(10%20%30%)`, `lab(50 20-30)`.
// Minifiers drop it. After a plain number, `(?![\w.])` keeps `12` and `1.5` from being split in two
// rgb( [ <number> | <percentage> | none ]{3} [ / <alpha-value> ]? )
// color( srgb [ <number> | <percentage> | none ]{3} [ / <alpha-value> ]? )
const spaceRgbaMatcher = /^(?:rgba?\(\s*|color\(\s*srgb\s+)([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:(%)|(?![\w.]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(?:(%)|(?![\w.]))\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(%)?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%-]))(%)?\s*)?\)$/i;

/**
 * Parses a valid RGB[A] CSS color function/string
 * https://www.w3.org/TR/css-color-4/#rgb-functions
 */
export const parseRgbaString = (input: string): RgbaColor | null => {
  const commaMatch = commaRgbaMatcher.exec(input);

  // Only the legacy comma syntax forbids mixing numbers and percentages
  // https://www.w3.org/TR/css-color-4/#rgb-functions
  if (commaMatch && (commaMatch[2] !== commaMatch[4] || commaMatch[4] !== commaMatch[6]))
    return null;

  const match = commaMatch || spaceRgbaMatcher.exec(input);

  if (!match) return null;

  // color(srgb ...) takes plain numbers from 0 to 1. Only "color(" has its bracket at index 5,
  // which is cheaper to check than running a regex
  const numberUnit = input[5] == "(" ? 1 / 255 : 1;

  // `Number("none")` is NaN, which clampRgba turns into 0
  return clampRgba({
    r: Number(match[1]) / (match[2] ? 100 / 255 : numberUnit),
    g: Number(match[3]) / (match[4] ? 100 / 255 : numberUnit),
    b: Number(match[5]) / (match[6] ? 100 / 255 : numberUnit),
    a: match[7] === undefined ? 1 : Number(match[7]) / (match[8] ? 100 : 1),
  });
};

export const rgbaToRgbaString = (rgba: RgbaColor): string => {
  const { r, g, b, a } = roundRgba(rgba);
  return a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
};
