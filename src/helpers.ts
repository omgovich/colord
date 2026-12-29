import { ANGLE_UNITS } from "./constants";

// A `NaN` number passes on purpose: `clamp` turns it into the lower bound
export const isNumeric = (value: unknown): boolean => {
  // A numeric string is a channel value, but a blank or non-numeric one is not:
  // `Number("")` and `Number("abc")` would otherwise clamp to 0 and parse as valid
  if (typeof value === "string") return value.trim().length > 0 && !isNaN(Number(value));
  if (typeof value === "number") return true;
  return false;
};

export const round = (number: number, digits = 0, base = Math.pow(10, digits)): number => {
  return Math.round(base * number) / base + 0;
};

export const floor = (number: number, digits = 0, base = Math.pow(10, digits)): number => {
  return Math.floor(base * number) / base + 0;
};

/**
 * Rounds an alpha value for output.
 *
 * Two digits are not enough: an alpha read from a HEX is an exact 8-bit ratio, and
 * rounding 155 of the 256 of them that way sends the color back as a different byte.
 * Three digits hold every byte, but the short form is kept wherever it names the very
 * same one, which is how 0x80 stays 0.5 rather than 0.502 — the way browsers print it.
 *
 * The factors are spelled out instead of calling `round`, which recomputes
 * `Math.pow(10, digits)` on every call, and this runs on the way out of every model.
 *
 * The 1e-9 clears the float noise that leaves an exact half such as 0.0145 (1.45%) as
 * 0.014499999999999999, which would round down. An 8-bit ratio is never that close to a half.
 */
export const roundAlpha = (alpha: number): number => {
  const short = Math.round(alpha * 100) / 100;
  return Math.round(short * 255) === alpha * 255 ? short : Math.round(alpha * 1000 + 1e-9) / 1000;
};

/**
 * Clamps a value between an upper and lower bound.
 * We use ternary operators because it makes the minified code
 * is 2 times shorter then `Math.min(Math.max(a,b),c)`
 * NaN is clamped to the lower bound
 */
export const clamp = (number: number, min = 0, max = 1): number => {
  return number > max ? max : number > min ? number : min;
};

/**
 * Processes and clamps a degree (angle) value properly.
 * Any `NaN` or `Infinity` will be converted to `0`.
 * Examples: -1 => 359, 361 => 1, 360 => 0
 *
 * Deliberately not the canonical `((degrees % 360) + 360) % 360`. That form
 * perturbs values already in range: `0.4` comes back as `0.39999999999997726`,
 * and 69% of hues in [0, 360) shift by up to 6e-14 degrees. Far too small to
 * change any 8-bit output, but the two-step form below is exact for every
 * in-range value and the same length, so nothing is traded for it.
 */
export const clampHue = (degrees: number): number => {
  degrees = isFinite(degrees) ? degrees % 360 : 0;
  return degrees < 0 ? degrees + 360 : degrees;
};

/**
 * Rounds a hue and keeps it inside [0, 360).
 * Rounding alone can produce exactly 360 (a raw hue of 359.6 rounds up), which
 * every consumer then has to special-case, so the wrap belongs here.
 *
 * The 1e-9 clears the float noise a few divisions leave behind, which makes an exact half such
 * as 122.5 come out as 122.49999999999999 and round down. It is far above that noise and far
 * below the distance of any other value from a half. lch and oklch round an atan2 result to
 * hundredths, which is never an exact half, so they skip it.
 * Examples: 359.6 => 0, 12.4 => 12
 */
export const roundHue = (degrees: number, digits = 0): number => {
  return round(digits ? degrees : degrees + 1e-9, digits) % 360;
};

/**
 * Converts a hue value to degrees from 0 to 360 inclusive.
 */
export const parseHue = (value: string, unit = "deg"): number => {
  return Number(value) * (ANGLE_UNITS[unit.toLowerCase()] || 1);
};
