import { clampLaba, labaToRgba, rgbaToLaba } from "../colorModels/lab";
import { RgbaColor } from "../types";

export type MixingColorSpace = "lab" | "rgb";

export const mix = (
  rgba1: RgbaColor,
  rgba2: RgbaColor,
  ratio: number,
  space?: MixingColorSpace
): RgbaColor => {
  const alpha = rgba1.a + (rgba2.a - rgba1.a) * ratio;
  // A transparent endpoint contributes no color. Keep the other channels exact instead
  // of taking them through LAB, which can move a half-integer across a rounding boundary.
  if (alpha > 0 && (!rgba1.a || !rgba2.a)) {
    const { r, g, b } = rgba1.a ? rgba1 : rgba2;
    return { r, g, b, a: alpha };
  }

  // CSS Color 4 mixes channels premultiplied by alpha, then divides them by the mixed alpha.
  // That equals a plain interpolation weighted toward the more opaque color,
  // so a fully transparent color adds no color of its own
  // https://www.w3.org/TR/css-color-4/#interpolation-alpha
  // A mixed alpha of 0 or less (two transparent colors, or a ratio outside 0..1) uses the plain
  // ratio. The spec gives transparent black there; the result is invisible either way
  const weight = alpha > 0 ? (rgba2.a * ratio) / alpha : ratio;
  const interpolate = (start: number, end: number): number => start + (end - start) * weight;

  // RGB interpolation matches the alpha compositing of browsers and design tools.
  // Identical RGB channels skip the LAB round trip too, so only alpha changes
  // No clamping needed: the plugin passes the result through the RGB parser, which clamps
  if (space === "rgb" || (rgba1.r === rgba2.r && rgba1.g === rgba2.g && rgba1.b === rgba2.b)) {
    // Nine decimals clear the float noise that leaves an exact half such as 14.5 just below it
    const channel = (start: number, end: number): number =>
      Math.round(interpolate(start, end) * 1e9) / 1e9;

    return {
      r: channel(rgba1.r, rgba2.r),
      g: channel(rgba1.g, rgba2.g),
      b: channel(rgba1.b, rgba2.b),
      a: alpha,
    };
  }

  const laba1 = rgbaToLaba(rgba1);
  const laba2 = rgbaToLaba(rgba2);

  const mixture = clampLaba({
    l: interpolate(laba1.l, laba2.l),
    a: interpolate(laba1.a, laba2.a),
    b: interpolate(laba1.b, laba2.b),
    alpha,
  });

  return labaToRgba(mixture);
};
