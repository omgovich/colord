import { RgbaColor } from "../types";
import { roundRgba, clampRgba } from "./rgb";

// Functional syntax
// rgb( <percentage>#{3} , <alpha-value>? )
// rgb( <number>#{3} , <alpha-value>? )
const commaRgbaMatcher = /^rgba?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*(?:,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i;

// Whitespace syntax, where a channel or the alpha may be `none` (a missing component, read as 0
// and never with a unit: the lookahead rejects `none%`). `color(srgb ...)` is the same, but its
// plain numbers go from 0 to 1
// rgb( [ <number> | <percentage> | none ]{3} [ / <alpha-value> ]? )
// color( srgb [ <number> | <percentage> | none ]{3} [ / <alpha-value> ]? )
const spaceRgbaMatcher = /^(?:rgba?\(\s*|color\(\s*srgb\s+)([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|none(?![\w%]))(%)?\s*)?\)$/i;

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
  const scale = input[5] == "(" ? 255 : 1;

  // `Number("none")` is NaN, which clampRgba turns into 0
  return clampRgba({
    r: match[2] ? Number(match[1]) / (100 / 255) : Number(match[1]) * scale,
    g: match[4] ? Number(match[3]) / (100 / 255) : Number(match[3]) * scale,
    b: match[6] ? Number(match[5]) / (100 / 255) : Number(match[5]) * scale,
    a: match[7] === undefined ? 1 : Number(match[7]) / (match[8] ? 100 : 1),
  });
};

export const rgbaToRgbaString = (rgba: RgbaColor): string => {
  const { r, g, b, a } = roundRgba(rgba);
  return a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
};
