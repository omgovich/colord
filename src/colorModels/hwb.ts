import { RgbaColor, HwbaColor, InputObject } from "../types";
import { clamp, clampHue, round, roundAlpha, roundHue, isNumeric } from "../helpers";
import { hsvaToRgba, rgbaToHsva } from "./hsv";

export const clampHwba = (hwba: HwbaColor): HwbaColor => ({
  h: clampHue(hwba.h),
  w: clamp(hwba.w, 0, 100),
  b: clamp(hwba.b, 0, 100),
  a: clamp(hwba.a),
});

export const roundHwba = (hwba: HwbaColor): HwbaColor => ({
  h: roundHue(hwba.h),
  // The 1e-9: an exact half such as 0.5 comes out as 0.49999999999999994 and would round down
  w: round(hwba.w + 1e-9),
  b: round(hwba.b + 1e-9),
  a: roundAlpha(hwba.a),
});

export const rgbaToHwba = (rgba: RgbaColor): HwbaColor => {
  const { h } = rgbaToHsva(rgba);
  const w = (Math.min(rgba.r, rgba.g, rgba.b) / 255) * 100;
  const b = 100 - (Math.max(rgba.r, rgba.g, rgba.b) / 255) * 100;
  return { h, w, b, a: rgba.a };
};

export const hwbaToRgba = (hwba: HwbaColor): RgbaColor => {
  // When the sum of whiteness and blackness reaches 100% the color is an
  // achromatic gray with value white / (white + black).
  // https://www.w3.org/TR/css-color-4/#hwb-to-rgb
  if (hwba.w + hwba.b >= 100) {
    return hsvaToRgba({ h: 0, s: 0, v: (hwba.w / (hwba.w + hwba.b)) * 100, a: hwba.a });
  }

  return hsvaToRgba({
    h: hwba.h,
    s: 100 - (hwba.w / (100 - hwba.b)) * 100,
    v: 100 - hwba.b,
    a: hwba.a,
  });
};

export const parseHwba = ({ h, w, b, a = 1 }: InputObject): RgbaColor | null => {
  if (!isNumeric(h) || !isNumeric(w) || !isNumeric(b) || !isNumeric(a)) return null;

  const hwba = clampHwba({
    h: Number(h),
    w: Number(w),
    b: Number(b),
    a: Number(a),
  });

  return hwbaToRgba(hwba);
};
