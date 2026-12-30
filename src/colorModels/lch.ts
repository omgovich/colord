import { RgbaColor, InputObject, LchaColor } from "../types";
import { clamp, clampHue, isNumeric, round, roundAlpha, roundHue } from "../helpers";
import { labaToRgba, rgbaToLaba } from "./lab";

/**
 * Limits LCH axis values.
 * https://www.w3.org/TR/css-color-4/#specifying-lab-lch
 * https://lea.verou.me/2020/04/lch-colors-in-css-what-why-and-how/#how-does-lch-work
 */
export const clampLcha = (laba: LchaColor): LchaColor => ({
  l: clamp(laba.l, 0, 100),
  // Negative chroma is clamped to 0; it is theoretically unbounded above
  c: laba.c > 0 ? laba.c : 0,
  h: clampHue(laba.h),
  a: laba.a,
});

export const roundLcha = (laba: LchaColor): LchaColor => ({
  l: round(laba.l, 2),
  c: round(laba.c, 2),
  h: roundHue(laba.h, 2),
  a: roundAlpha(laba.a),
});

export const parseLcha = ({ l, c, h, a = 1, ok }: InputObject): RgbaColor | null => {
  // Objects marked with `ok: true` are OKLCH colors, not CIE LCH (see the oklch plugin).
  // Strict check, the same as the oklch parser's, so any other `ok` value is left as it was
  if (ok === true || !isNumeric(l) || !isNumeric(c) || !isNumeric(h) || !isNumeric(a)) return null;

  const lcha = clampLcha({
    l: Number(l),
    c: Number(c),
    h: Number(h),
    a: Number(a),
  });

  return lchaToRgba(lcha);
};

/**
 * Performs RGB → CIEXYZ → CIELAB → CIELCH color conversion
 * https://www.w3.org/TR/css-color-4/#color-conversion-code
 */
export const rgbaToLcha = (rgba: RgbaColor): LchaColor => {
  const laba = rgbaToLaba(rgba);

  // Axis values that both round to 0 at 3 decimals are the float noise of a gray, which would
  // give it a hue. Any other color keeps its exact axes, so its chroma and hue are not rounded twice.
  const gray = !round(laba.a, 3) && !round(laba.b, 3);
  const a = gray ? 0 : laba.a;
  const b = gray ? 0 : laba.b;

  const hue = 180 * (Math.atan2(b, a) / Math.PI);

  return {
    l: laba.l,
    c: Math.sqrt(a * a + b * b),
    h: hue < 0 ? hue + 360 : hue,
    a: laba.alpha,
  };
};

/**
 * Performs CIELCH → CIELAB → CIEXYZ → RGB color conversion
 * https://www.w3.org/TR/css-color-4/#color-conversion-code
 */
export const lchaToRgba = (lcha: LchaColor): RgbaColor => {
  return labaToRgba({
    l: lcha.l,
    a: lcha.c * Math.cos((lcha.h * Math.PI) / 180),
    b: lcha.c * Math.sin((lcha.h * Math.PI) / 180),
    alpha: lcha.a,
  });
};
