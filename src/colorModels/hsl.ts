import { InputObject, RgbaColor, HslaColor, HsvaColor } from "../types";
import { clamp, clampHue, round, roundAlpha, roundHue, isNumeric } from "../helpers";
import { hsvaToRgba, rgbaToHsva } from "./hsv";

export const clampHsla = (hsla: HslaColor): HslaColor => ({
  h: clampHue(hsla.h),
  s: clamp(hsla.s, 0, 100),
  l: clamp(hsla.l, 0, 100),
  a: clamp(hsla.a),
});

export const roundHsla = (hsla: HslaColor): HslaColor => ({
  h: roundHue(hsla.h),
  // The 1e-9: an exact half such as 87.5 comes out as 87.49999999999999 and would round down
  s: round(hsla.s + 1e-9),
  l: round(hsla.l + 1e-9),
  a: roundAlpha(hsla.a),
});

export const parseHsla = ({ h, s, l, a = 1 }: InputObject): RgbaColor | null => {
  if (!isNumeric(h) || !isNumeric(s) || !isNumeric(l) || !isNumeric(a)) return null;

  const hsla = clampHsla({
    h: Number(h),
    s: Number(s),
    l: Number(l),
    a: Number(a),
  });

  return hslaToRgba(hsla);
};

export const hslaToHsva = ({ h, s, l, a }: HslaColor): HsvaColor => {
  s *= (l < 50 ? l : 100 - l) / 100;

  return {
    h: h,
    s: s > 0 ? ((2 * s) / (l + s)) * 100 : 0,
    v: l + s,
    a,
  };
};

export const hsvaToHsla = ({ h, s, v, a }: HsvaColor): HslaColor => {
  const hh = ((200 - s) * v) / 100;

  return {
    h,
    s: hh > 0 && hh < 200 ? ((s * v) / 100 / (hh <= 100 ? hh : 200 - hh)) * 100 : 0,
    l: hh / 2,
    a,
  };
};

export const hslaToRgba = (hsla: HslaColor): RgbaColor => {
  return hsvaToRgba(hslaToHsva(hsla));
};

export const rgbaToHsla = (rgba: RgbaColor): HslaColor => {
  return hsvaToHsla(rgbaToHsva(rgba));
};
