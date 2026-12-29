import { InputObject, RgbaColor, HsvaColor } from "../types";
import { clamp, clampHue, isNumeric, round, roundAlpha, roundHue } from "../helpers";

export const clampHsva = (hsva: HsvaColor): HsvaColor => ({
  h: clampHue(hsva.h),
  s: clamp(hsva.s, 0, 100),
  v: clamp(hsva.v, 0, 100),
  a: clamp(hsva.a),
});

export const roundHsva = (hsva: HsvaColor): HsvaColor => ({
  h: roundHue(hsva.h),
  // The 1e-9: an exact half such as 57.5 comes out as 57.49999999999999 and would round down
  s: round(hsva.s + 1e-9),
  v: round(hsva.v + 1e-9),
  a: roundAlpha(hsva.a),
});

export const parseHsva = ({ h, s, v, a = 1 }: InputObject): RgbaColor | null => {
  if (!isNumeric(h) || !isNumeric(s) || !isNumeric(v) || !isNumeric(a)) return null;

  const hsva = clampHsva({
    h: Number(h),
    s: Number(s),
    v: Number(v),
    a: Number(a),
  });

  return hsvaToRgba(hsva);
};

export const rgbaToHsva = ({ r, g, b, a }: RgbaColor): HsvaColor => {
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);

  const hh = delta
    ? max === r
      ? (g - b) / delta
      : max === g
      ? 2 + (b - r) / delta
      : 4 + (r - g) / delta
    : 0;

  return {
    h: 60 * (hh < 0 ? hh + 6 : hh),
    s: max ? (delta / max) * 100 : 0,
    v: (max / 255) * 100,
    a,
  };
};

export const hsvaToRgba = ({ h, s, v, a }: HsvaColor): RgbaColor => {
  h = (h / 360) * 6;
  s = s / 100;
  v = v / 100;

  const hh = Math.floor(h),
    b = v * (1 - s),
    c = v * (1 - (h - hh) * s),
    d = v * (1 - (1 - h + hh) * s),
    module = hh % 6;

  // Nine decimals clear the float noise that makes an exact half such as 127.5 come out as
  // 127.49999999999999, which would round down. They keep every 8-bit value and its halves intact.
  const channel = (ratio: number) => Math.round(ratio * 255e9) / 1e9 + 0;

  // One table serves all three channels: green reads it 4 places on, blue 2 places on
  const table = [v, c, b, b, d, v, v, c, b, b];

  return {
    r: channel(table[module]),
    g: channel(table[module + 4]),
    b: channel(table[module + 2]),
    a: a,
  };
};
