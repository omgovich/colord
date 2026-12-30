import { RgbaColor, LabaColor, InputObject } from "../types";
import { clamp, isNumeric, round, roundAlpha } from "../helpers";
import { D50, rgbaToXyza, xyzaToRgba } from "./xyz";

// Conversion factors from https://en.wikipedia.org/wiki/CIELAB_color_space
const e = 216 / 24389;
const k = 24389 / 27;

/**
 * Clamps LAB axis values as defined in CSS Color Level 4 specs.
 * https://www.w3.org/TR/css-color-4/#specifying-lab-lch
 */
export const clampLaba = (laba: LabaColor): LabaColor => ({
  // CIE Lightness is clamped to [0%, 100%] at parse time
  // https://www.w3.org/TR/css-color-4/#specifying-lab-lch
  l: clamp(laba.l, 0, 100),
  // A and B axis values are signed (allow both positive and negative values)
  // and theoretically unbounded (but in practice do not exceed ±160).
  // NaN (`none` in a string, or a failed computation in an object) counts as 0
  a: laba.a || 0,
  b: laba.b || 0,
  alpha: clamp(laba.alpha),
});

export const roundLaba = (laba: LabaColor): LabaColor => ({
  l: round(laba.l, 2),
  a: round(laba.a, 2),
  b: round(laba.b, 2),
  alpha: roundAlpha(laba.alpha),
});

export const parseLaba = ({ l, a, b, alpha = 1, ok }: InputObject): RgbaColor | null => {
  // Objects marked with `ok: true` are OKLab colors, not CIE LAB (see the oklab plugin).
  // Strict check, the same as the oklab parser's, so any other `ok` value is left as it was
  if (ok === true || !isNumeric(l) || !isNumeric(a) || !isNumeric(b) || !isNumeric(alpha))
    return null;

  const laba = clampLaba({
    l: Number(l),
    a: Number(a),
    b: Number(b),
    alpha: Number(alpha),
  });

  return labaToRgba(laba);
};

/**
 * Performs RGB → CIEXYZ → LAB color conversion
 * https://www.w3.org/TR/css-color-4/#color-conversion-code
 */
export const rgbaToLaba = (rgba: RgbaColor): LabaColor => {
  // Compute XYZ scaled relative to D50 reference white
  const xyza = rgbaToXyza(rgba);
  let x = xyza.x / D50.x;
  let y = xyza.y / D50.y;
  let z = xyza.z / D50.z;

  x = x > e ? Math.cbrt(x) : (k * x + 16) / 116;
  y = y > e ? Math.cbrt(y) : (k * y + 16) / 116;
  z = z > e ? Math.cbrt(z) : (k * z + 16) / 116;

  // A gray RGB has no a and b, but the XYZ matrices leave a few 1e-6 of noise in them
  const gray = rgba.r === rgba.g && rgba.g === rgba.b;

  return {
    l: 116 * y - 16,
    a: gray ? 0 : 500 * (x - y),
    b: gray ? 0 : 200 * (y - z),
    alpha: xyza.a,
  };
};

/**
 * Performs LAB → CIEXYZ → RGB color conversion
 * https://www.w3.org/TR/css-color-4/#color-conversion-code
 */
export const labaToRgba = (laba: LabaColor): RgbaColor => {
  const y = (laba.l + 16) / 116;
  const x = laba.a / 500 + y;
  const z = y - laba.b / 200;

  const rgba = xyzaToRgba({
    x: (Math.pow(x, 3) > e ? Math.pow(x, 3) : (116 * x - 16) / k) * D50.x,
    y: (laba.l > k * e ? Math.pow((laba.l + 16) / 116, 3) : laba.l / k) * D50.y,
    z: (Math.pow(z, 3) > e ? Math.pow(z, 3) : (116 * z - 16) / k) * D50.z,
    a: laba.alpha,
  });

  // The XYZ matrices send a gray back to channels a few 1e-5 apart, which would give it a hue
  if (!laba.a && !laba.b) rgba.r = rgba.b = rgba.g;
  return rgba;
};
