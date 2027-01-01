/* eslint-disable @typescript-eslint/ban-ts-comment */
import { colord, random, getFormat, extend, Colord, AnyColor, Plugin } from "../src/";
import { fixtures, lime, saturationLevels } from "./fixtures";
import { clampHue, round, roundHue } from "../src/helpers";

it("Converts between HEX, RGB, HSL and HSV color models properly", () => {
  for (const fixture of fixtures) {
    expect(colord(fixture.rgb).toHex()).toBe(fixture.hex);
    expect(colord(fixture.hsl).toHex()).toBe(fixture.hex);
    expect(colord(fixture.hsv).toHex()).toBe(fixture.hex);

    expect(colord(fixture.hex).toRgb()).toMatchObject({ ...fixture.rgb, a: 1 });
    expect(colord(fixture.hsl).toRgb()).toMatchObject({ ...fixture.rgb, a: 1 });
    expect(colord(fixture.hsv).toRgb()).toMatchObject({ ...fixture.rgb, a: 1 });

    expect(colord(fixture.hex).toHsl()).toMatchObject({ ...fixture.hsl, a: 1 });
    expect(colord(fixture.rgb).toHsl()).toMatchObject({ ...fixture.hsl, a: 1 });
    expect(colord(fixture.hsv).toHsl()).toMatchObject({ ...fixture.hsl, a: 1 });

    expect(colord(fixture.hex).toHsv()).toMatchObject({ ...fixture.hsv, a: 1 });
    expect(colord(fixture.rgb).toHsv()).toMatchObject({ ...fixture.hsv, a: 1 });
    expect(colord(fixture.hsl).toHsv()).toMatchObject({ ...fixture.hsv, a: 1 });
  }
});

/**
 * hsl() to sRGB as CSS Color 4 describes it, in integer arithmetic so nothing is lost to floating
 * point: `h` is in whole degrees, `s` and `l` are whole percents. Each channel is rounded half up,
 * which is what browsers do.
 */
const hslToRgbExact = (h: number, s: number, l: number): number[] =>
  [0, 8, 4].map((n) => {
    // k and m of the CSS formula, both multiplied by 30
    const k = (30 * n + h) % 360;
    const m = Math.max(-30, Math.min(k - 90, 270 - k, 30));
    // the channel in 1 / 300000
    const channel = 3000 * l - s * Math.min(l, 100 - l) * m;
    return Math.floor((255 * channel + 150000) / 300000);
  });

/** The same for hsv, with the channels in 1 / 600000 */
const hsvToRgbExact = (h: number, s: number, v: number): number[] => {
  const rest = h % 60;
  const max = v * 6000;
  const min = v * (100 - s) * 60;
  const falling = v * (6000 - rest * s);
  const rising = v * (6000 - (60 - rest) * s);
  const sector = Math.floor(h / 60) % 6;
  return [
    [max, falling, min, min, rising, max][sector],
    [rising, max, max, falling, min, min][sector],
    [min, min, rising, max, max, falling][sector],
  ].map((channel) => Math.floor((255 * channel + 300000) / 600000));
};

it("Rounds a channel that is exactly half up in HSL and HSV", () => {
  // 127.5 and 25.5 used to come out of the conversion as 127.49999999999999 and 25.499999999999996
  expect(colord("hsl(0, 100%, 55%)").toHex()).toBe("#ff1a1a");
  expect(colord({ h: 0, s: 90, v: 100 }).toHex()).toBe("#ff1a1a");
  expect(colord({ h: 120, s: 50, l: 20 }).toRgb()).toMatchObject({ r: 26, g: 77, b: 26 });

  // Every hsl() and hsv() of whole percents at the hues 0, 30, ... 330
  const wrong: string[] = [];
  for (let h = 0; h < 360; h += 30) {
    for (let s = 0; s <= 100; s++) {
      for (let x = 0; x <= 100; x++) {
        const hsl = colord({ h, s, l: x }).toRgb();
        const hslExact = hslToRgbExact(h, s, x);
        if (hsl.r !== hslExact[0] || hsl.g !== hslExact[1] || hsl.b !== hslExact[2]) {
          wrong.push(`hsl(${h}, ${s}%, ${x}%) gave ${[hsl.r, hsl.g, hsl.b]}, not ${hslExact}`);
        }

        const hsv = colord({ h, s, v: x }).toRgb();
        const hsvExact = hsvToRgbExact(h, s, x);
        if (hsv.r !== hsvExact[0] || hsv.g !== hsvExact[1] || hsv.b !== hsvExact[2]) {
          wrong.push(`hsv(${h}, ${s}%, ${x}%) gave ${[hsv.r, hsv.g, hsv.b]}, not ${hsvExact}`);
        }
      }
    }
  }

  expect(wrong.slice(0, 10)).toEqual([]);
});

/** `numerator / denominator` rounded half up, in integer arithmetic */
const roundHalfUp = (numerator: number, denominator: number): number =>
  Math.floor((2 * numerator + denominator) / (2 * denominator));

/** The hue of rgb() in whole degrees as CSS Color 4 describes it, in integer arithmetic */
const hueExact = (r: number, g: number, b: number): number => {
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (!delta) return 0;
  // Where the hue sits on the color wheel in sixths of delta, from 0 to 6 * delta
  const sixths =
    max === r
      ? (g - b + 6 * delta) % (6 * delta)
      : max === g
      ? 2 * delta + b - r
      : 4 * delta + r - g;
  return roundHalfUp(60 * sixths, delta) % 360;
};

it("Rounds a hue and a saturation that are exactly half up in HSL and HSV", () => {
  // The hue of rgb(0 120 5) is 122.5, which came out as 122.49999999999999. The HSL saturation of
  // rgb(3 3 45) is 87.5%, which came out as 87.49999999999999, and the HSV one of rgb(17 17 40) is
  // 57.5%, which came out as 57.49999999999999.
  expect(colord({ r: 0, g: 120, b: 5 }).toHsl()).toEqual({ h: 123, s: 100, l: 24, a: 1 });
  expect(colord({ r: 0, g: 120, b: 5 }).toHsv()).toEqual({ h: 123, s: 100, v: 47, a: 1 });
  expect(colord({ r: 0, g: 120, b: 5 }).hue()).toBe(123);
  expect(colord({ r: 3, g: 3, b: 45 }).toHslString()).toBe("hsl(240, 88%, 9%)");
  expect(colord({ r: 17, g: 17, b: 40 }).toHsv()).toEqual({ h: 240, s: 58, v: 16, a: 1 });

  const wrong: string[] = [];

  // The hue for every distance between the largest and the smallest channel, in each of the six
  // sectors of the color wheel. It does not depend on the smallest channel, which stays 0 here.
  for (let delta = 1; delta <= 255; delta++) {
    for (let t = 0; t <= delta; t++) {
      for (const [r, g, b] of [
        [delta, t, 0],
        [delta, 0, t],
        [t, delta, 0],
        [0, delta, t],
        [0, t, delta],
        [t, 0, delta],
      ]) {
        const color = colord({ r, g, b });
        const exact = hueExact(r, g, b);
        if (color.toHsl().h !== exact || color.toHsv().h !== exact) {
          wrong.push(
            `rgb(${r} ${g} ${b}) gave ${color.toHsl().h} and ${color.toHsv().h}, not ${exact}`
          );
        }
      }
    }
  }

  // The saturation and lightness for every largest and smallest channel (the middle one does not
  // matter), as hsl s, hsl l, hsv s and hsv v
  for (let max = 0; max <= 255; max++) {
    for (let min = 0; min <= max; min++) {
      const hsl = colord({ r: max, g: min, b: min }).toHsl();
      const hsv = colord({ r: max, g: min, b: min }).toHsv();
      const sum = max + min;
      const exact = [
        sum && sum < 510 ? roundHalfUp(100 * (max - min), sum <= 255 ? sum : 510 - sum) : 0,
        roundHalfUp(100 * sum, 510),
        max ? roundHalfUp(100 * (max - min), max) : 0,
        roundHalfUp(100 * max, 255),
      ];
      const got = [hsl.s, hsl.l, hsv.s, hsv.v];
      if (got.some((value, i) => value !== exact[i])) {
        wrong.push(`rgb(${max} ${min} ${min}) gave ${got}, not ${exact}`);
      }
    }
  }

  expect(wrong.slice(0, 10)).toEqual([]);
});

it("Rounds a lightness and a value that are exactly half up in HSL and HSV", () => {
  // hsl(0 0% 0.5%) is rgb(1.275 1.275 1.275), whose lightness came out as 0.49999999999999994
  expect(colord("hsl(0 0% 0.5%)").toHslString()).toBe("hsl(0, 0%, 1%)");
  expect(colord({ h: 0, s: 50, v: 13.5 }).toHsv()).toEqual({ h: 0, s: 50, v: 14, a: 1 });

  // Every lightness and value from 0.5% to 99.5% in steps of 1%
  const wrong: string[] = [];
  for (let x = 0; x < 100; x++) {
    for (const s of [0, 50, 100]) {
      const l = colord({ h: 0, s, l: x + 0.5 }).toHsl().l;
      const v = colord({ h: 0, s, v: x + 0.5 }).toHsv().v;
      if (l !== x + 1) wrong.push(`hsl(0, ${s}%, ${x + 0.5}%) gave l ${l}`);
      if (v !== x + 1) wrong.push(`hsv(0, ${s}%, ${x + 0.5}%) gave v ${v}`);
    }
  }

  expect(wrong.slice(0, 10)).toEqual([]);
});

it("Parses and converts a color", () => {
  for (const format in lime) {
    const instance = colord(lime[format] as AnyColor);
    expect(instance.toHex()).toBe(lime.hex);
    expect(instance.toRgb()).toMatchObject(lime.rgba);
    expect(instance.toRgbString()).toBe(lime.rgbString);
    expect(instance.toHsl()).toMatchObject(lime.hsla);
    expect(instance.toHslString()).toBe(lime.hslString);
    expect(instance.toHsv()).toMatchObject(lime.hsva);
  }
});

it("Adds alpha number to RGB and HSL strings only if the color has an opacity", () => {
  expect(colord("rgb(0, 0, 0)").toRgbString()).toBe("rgb(0, 0, 0)");
  expect(colord("hsl(0, 0%, 0%)").toHslString()).toBe("hsl(0, 0%, 0%)");
  expect(colord("rgb(0, 0, 0)").alpha(0.5).toRgbString()).toBe("rgba(0, 0, 0, 0.5)");
  expect(colord("hsl(0, 0%, 0%)").alpha(0.5).toHslString()).toBe("hsla(0, 0%, 0%, 0.5)");
});

it("Keeps the hue within [0, 360) so HSL/HSV round-trips are stable", () => {
  // rgb(221, 4, 5) has a hue that rounds up to 360, which used to be emitted
  // verbatim while parsing normalizes it back to 0 — breaking the round-trip.
  const red = colord({ r: 221, g: 4, b: 5 });
  expect(red.toHsl().h).toBe(0);
  expect(red.toHsv().h).toBe(0);
  expect(colord(red.toHslString()).toHslString()).toBe(red.toHslString());
  expect(colord(red.toHsv()).toHsv()).toMatchObject(red.toHsv());
});

it("Clamps a hue into [0, 360)", () => {
  // The upper bound is exclusive, and non-finite input falls back to 0 — both
  // are relied upon by every model that carries a hue.
  expect(clampHue(360)).toBe(0);
  expect(clampHue(0)).toBe(0);
  expect(clampHue(NaN)).toBe(0);
  expect(clampHue(-1)).toBe(359);
  expect(clampHue(361)).toBe(1);
});

it("Rounds a hue into [0, 360)", () => {
  // The single place the invariant lives, so every model depends on it. The
  // `digits` argument is used by LCH only.
  expect(roundHue(359.6)).toBe(0);
  expect(roundHue(359.4)).toBe(359);
  expect(roundHue(12.4)).toBe(12);
  expect(roundHue(0)).toBe(0);
  expect(roundHue(359.996, 2)).toBe(0);
  expect(roundHue(359.72, 2)).toBe(359.72);
});

it("Accepts a hue of 360 on input and reports it as 0", () => {
  // 360deg is a valid CSS hue and the same angle as 0. Parsing normalizes it,
  // so nothing downstream has to special-case a full turn.
  expect(colord({ h: 360, s: 100, l: 50 }).toHsl()).toMatchObject({ h: 0, s: 100, l: 50 });
  expect(colord({ h: 360, s: 100, v: 100 }).toHsv()).toMatchObject({ h: 0, s: 100, v: 100 });
  expect(colord("hsl(360, 100%, 50%)").toHslString()).toBe("hsl(0, 100%, 50%)");
  expect(colord("hsl(360deg 100% 50%)").toHslString()).toBe("hsl(0, 100%, 50%)");
  expect(colord("hsl(90, 50%, 50%)").hue(360).toHslString()).toBe("hsl(0, 50%, 50%)");
  // ...and it is the same color as 0, not a different one
  expect(colord({ h: 360, s: 100, l: 50 }).toHex()).toBe(colord({ h: 0, s: 100, l: 50 }).toHex());
});

it("Rotates across the 0/360 boundary", () => {
  // `rotate` reads `hue()`, so it depends on the wrap: for these colors the
  // getter used to report 360 and now reports 0.
  const red = colord({ r: 120, g: 0, b: 1 });
  expect(red.hue()).toBe(0);
  expect(red.rotate(15).hue()).toBe(15);
  expect(red.rotate(-15).hue()).toBe(345);
  expect(colord("hsl(350, 100%, 50%)").rotate(20).hue()).toBe(10);
  expect(colord("hsl(10, 100%, 50%)").rotate(-20).hue()).toBe(350);
});

it("Reports the same hue through every accessor", () => {
  // Each of these rounds the hue separately, so they can drift apart if any of
  // them forgets to wrap 360 back to 0.
  for (const rgb of [
    { r: 221, g: 4, b: 5 },
    { r: 120, g: 0, b: 1 },
    { r: 121, g: 1, b: 2 },
  ]) {
    const color = colord(rgb);
    expect(color.hue()).toBe(color.toHsl().h);
    expect(color.hue()).toBe(color.toHsv().h);
    expect(color.hue()).toBe(0);
  }
});

it("Keeps the hue of a nearly gray color", () => {
  expect(colord("hsl(240 0.1% 99.9%)").hue()).toBe(240);
  expect(colord("hsl(240 0.1% 99.9%)").saturate(0.5).darken(0.5).toHex()).toBe("#3f3fbf");
});

it("Parses modern RGB functional notations", () => {
  expect(colord("rgb(0% 50% 100%)").toRgb()).toMatchObject({ r: 0, g: 128, b: 255, a: 1 });
  expect(colord("rgb(10% 20% 30% / 33%)").toRgb()).toMatchObject({ r: 26, g: 51, b: 77, a: 0.33 });
  expect(colord("rgba(10% 20% 30% / 0.5)").toRgb()).toMatchObject({ r: 26, g: 51, b: 77, a: 0.5 });
  // Numbers and percentages may be mixed in the space-separated syntax
  expect(colord("rgb(10% 20 30)").toRgb()).toMatchObject({ r: 26, g: 20, b: 30, a: 1 });
  expect(colord("rgb(255 50% 0 / 50%)").toRgb()).toMatchObject({ r: 255, g: 128, b: 0, a: 0.5 });
  expect(colord("rgba(0 0% 1e2%)").toHex()).toBe("#0000ff");
  // CSS Syntax 3 does not require whitespace after `%` or before a sign
  expect(colord("rgb(10%20%30%)").toHex()).toBe("#1a334d");
  expect(colord("rgb(10%20%30%/50%)").toRgb()).toMatchObject({ r: 26, g: 51, b: 77, a: 0.5 });
  expect(colord("rgb(10%20 30)").toRgb()).toMatchObject({ r: 26, g: 20, b: 30, a: 1 });
  expect(colord("rgb(10+20+30)").toRgb()).toMatchObject({ r: 10, g: 20, b: 30, a: 1 });
  expect(colord("rgb(10-20 30)").toRgb()).toMatchObject({ r: 10, g: 0, b: 30, a: 1 });
  expect(colord("color(srgb 10%20%30%)").toHex()).toBe("#1a334d");
  expect(colord("color(srgb 10%.5-.1)").toRgb()).toMatchObject({ r: 26, g: 128, b: 0, a: 1 });
  expect(colord("rgb(10.5 20)").isValid()).toBe(false);
  expect(colord("rgb(none-10 20)").isValid()).toBe(false);
});

it("Parses color(srgb ...)", () => {
  // Black is also what an invalid string gives, so check that it parsed
  expect(colord("color(srgb 0% 0% 0%)").isValid()).toBe(true);
  expect(colord("color(srgb 0% 0% 0%)").toRgb()).toMatchObject({ r: 0, g: 0, b: 0, a: 1 });
  expect(colord("color(srgb 100% 50% 0%)").toRgb()).toMatchObject({ r: 255, g: 128, b: 0, a: 1 });
  // Plain numbers go from 0 to 1
  expect(colord("color(srgb 1 0.5 0)").toRgb()).toMatchObject({ r: 255, g: 128, b: 0, a: 1 });
  expect(colord("color(srgb 0.2 .4 6e-1 / 0.5)").toHex()).toBe("#33669980");
  expect(colord("color(srgb 1 0 0 / 50%)").toRgb()).toMatchObject({ r: 255, g: 0, b: 0, a: 0.5 });
  // Numbers and percentages may be mixed, out-of-range values are clamped
  expect(colord("color(srgb 100% 0.5 -1)").toRgb()).toMatchObject({ r: 255, g: 128, b: 0, a: 1 });
  expect(colord("color(srgb 2 150% 0)").toHex()).toBe("#ffff00");
  expect(colord("  COLOR( SRGB  1 1 1 )").toHex()).toBe("#ffffff");
  expect(getFormat("color(srgb 1 0 0)")).toBe("rgb");
});

it("Rejects malformed color() functions", () => {
  expect(colord("color(srgb 1 0)").isValid()).toBe(false);
  expect(colord("color(srgb 1 0 0 0)").isValid()).toBe(false);
  expect(colord("color(srgb, 1, 0, 0)").isValid()).toBe(false);
  expect(colord("color(srgb1 0 0)").isValid()).toBe(false);
  expect(colord("color(1 0 0)").isValid()).toBe(false);
  expect(colord("colorsrgb 1 0 0").isValid()).toBe(false);
  expect(colord("color(srgb 1 0 0").isValid()).toBe(false);
});

it("Does not parse color() spaces other than srgb yet", () => {
  // Valid CSS, but these need their own conversions, not just a scale
  expect(colord("color(srgb-linear 1 0 0)").isValid()).toBe(false);
  expect(colord("color(display-p3 1 0 0)").isValid()).toBe(false);
});

it("Reads `none` as 0", () => {
  expect(colord("rgb(128 none none)").toRgb()).toMatchObject({ r: 128, g: 0, b: 0, a: 1 });
  expect(colord("rgb(none 50% none / 50%)").toRgb()).toMatchObject({ r: 0, g: 128, b: 0, a: 0.5 });
  expect(colord("rgba(none none 255 / none)").toRgb()).toMatchObject({ r: 0, g: 0, b: 255, a: 0 });
  expect(colord("rgb( NONE  None nOnE )").isValid()).toBe(true);
  expect(colord("rgb( NONE  None nOnE )").toRgb()).toMatchObject({ r: 0, g: 0, b: 0, a: 1 });
  expect(colord("hsl(none none none)").isValid()).toBe(true);
  expect(colord("hsl(none none none)").toRgb()).toMatchObject({ r: 0, g: 0, b: 0, a: 1 });
  expect(colord("hsl(none 100% 50%)").toRgb()).toMatchObject({ r: 255, g: 0, b: 0, a: 1 });
  expect(colord("hsl(120 none 50%)").toRgb()).toMatchObject({ r: 128, g: 128, b: 128, a: 1 });
  expect(colord("hsl(120deg 100% none / 50%)").toRgb()).toMatchObject({ r: 0, g: 0, b: 0, a: 0.5 });
  expect(colord("color(srgb none 1 none / none)").toRgb()).toMatchObject({
    r: 0,
    g: 255,
    b: 0,
    a: 0,
  });
});

it("Rejects `none` with a unit or where it is not allowed", () => {
  // A missing component has no unit
  expect(colord("rgb(none% 0 0)").isValid()).toBe(false);
  expect(colord("rgb(0 none% 0)").isValid()).toBe(false);
  expect(colord("rgb(0 0 0 / none%)").isValid()).toBe(false);
  expect(colord("hsl(nonedeg 50% 50%)").isValid()).toBe(false);
  expect(colord("hsl(noneturn 50% 50%)").isValid()).toBe(false);
  expect(colord("hsl(0 none% 50%)").isValid()).toBe(false);
  expect(colord("color(srgb none% 0 0)").isValid()).toBe(false);
  expect(colord("rgb(nonee 0 0)").isValid()).toBe(false);
  expect(colord("rgb(none1 0 0)").isValid()).toBe(false);
  expect(colord("rgb(none0 0)").isValid()).toBe(false);
  expect(colord("rgb(+none 0 0)").isValid()).toBe(false);
  // `none` is for the space-separated syntax only, the legacy comma one does not know it
  expect(colord("rgb(none, 0, 0)").isValid()).toBe(false);
  expect(colord("rgba(0, 0, 0, none)").isValid()).toBe(false);
  expect(colord("hsl(none, 0%, 0%)").isValid()).toBe(false);
  expect(colord("hsla(0, 0%, 0%, none)").isValid()).toBe(false);
  expect(colord("none").isValid()).toBe(false);
});

it("Parses modern HSL functional notations", () => {
  expect(colord("hsl(120deg 100% 50%)").toHsl()).toMatchObject({ h: 120, s: 100, l: 50, a: 1 });
  expect(colord("hsl(10deg 20% 30% / 0.1)").toHsl()).toMatchObject({ h: 10, s: 20, l: 30, a: 0.1 });
  expect(colord("hsl(10deg 20% 30% / 90%)").toHsl()).toMatchObject({ h: 10, s: 20, l: 30, a: 0.9 });
  expect(colord("hsl(90deg 50% 50%/50%)").toHsl()).toMatchObject({ h: 90, s: 50, l: 50, a: 0.5 });
  // Saturation and lightness may be plain numbers (50 = 50%)
  expect(colord("hsl(120 100 50)").toHsl()).toMatchObject({ h: 120, s: 100, l: 50, a: 1 });
  expect(colord("hsl(10deg 20 30% / 0.1)").toHsl()).toMatchObject({ h: 10, s: 20, l: 30, a: 0.1 });
  expect(colord("hsl(1.2e2 5e1 5E1 / 50%)").toHex()).toBe("#40bf4080");
  // CSS Syntax 3 does not require whitespace after `%` or before a sign (except `-` after an ident/unit)
  expect(colord("hsl(120 100%50%)").toHsl()).toMatchObject({ h: 120, s: 100, l: 50, a: 1 });
  expect(colord("hsl(120+100%50%)").toHsl()).toMatchObject({ h: 120, s: 100, l: 50, a: 1 });
  expect(colord("hsl(120deg+100%50%)").toHsl()).toMatchObject({ h: 120, s: 100, l: 50, a: 1 });
  expect(colord("hsl(120deg-50% 50%)").isValid()).toBe(false);
  expect(colord("hsl(120deg50% 50%)").isValid()).toBe(false);
  expect(colord("hsl(none-50% 50%)").isValid()).toBe(false);
});

it("Supports HEX4 and HEX8 color models", () => {
  expect(colord("#ffffffff").toRgb()).toMatchObject({ r: 255, g: 255, b: 255, a: 1 });
  expect(colord("#80808080").toRgb()).toMatchObject({ r: 128, g: 128, b: 128, a: 0.5 });
  expect(colord("#AAAF").toRgb()).toMatchObject({ r: 170, g: 170, b: 170, a: 1 });
  expect(colord("#5550").toRgb()).toMatchObject({ r: 85, g: 85, b: 85, a: 0 });
  expect(colord({ r: 255, g: 255, b: 255, a: 1 }).toHex()).toBe("#ffffff");
  expect(colord({ r: 170, g: 170, b: 170, a: 0.5 }).toHex()).toBe("#aaaaaa80");
  expect(colord({ r: 128, g: 128, b: 128, a: 0 }).toHex()).toBe("#80808000");
});

it("Parses and serializes every HEX digit exactly", () => {
  // Every byte survives a HEX6/HEX8 round trip, in both digit cases.
  for (let byte = 0; byte < 256; byte++) {
    const digits = byte.toString(16).padStart(2, "0");
    const hex6 = `#${digits}${digits}${digits}`;
    expect(colord(hex6).toRgb()).toMatchObject({ r: byte, g: byte, b: byte, a: 1 });
    expect(colord(hex6.toUpperCase()).toRgb()).toMatchObject({ r: byte, g: byte, b: byte, a: 1 });
    expect(colord({ r: byte, g: byte, b: byte, a: 1 }).toHex()).toBe(hex6);
    // The alpha byte is read exactly, so it survives too — on its own and through
    // an RGB string (255 is left out: an opaque color serializes back to HEX6).
    const hex8 = `${hex6}${digits}`;
    expect(colord(hex8).toRgb()).toMatchObject({ r: byte, g: byte, b: byte });
    if (byte < 255) {
      expect(colord(hex8).toHex()).toBe(hex8);
      expect(colord(colord(hex8).toRgbString()).toHex()).toBe(hex8);
    }
  }

  // Every nibble is duplicated into a full byte by the HEX3/HEX4 shorthand.
  for (let nibble = 0; nibble < 16; nibble++) {
    const digit = nibble.toString(16);
    const byte = nibble * 17;
    expect(colord(`#${digit}${digit}${digit}`).toRgb()).toMatchObject({
      r: byte,
      g: byte,
      b: byte,
      a: 1,
    });
    expect(colord(`#000${digit}`).toRgb()).toMatchObject({ r: 0, g: 0, b: 0 });
    if (nibble < 15) expect(colord(`#000${digit}`).toHex()).toBe(`#000000${digit}${digit}`);
  }

  // The alpha byte is the one nearest to the stored alpha, not to the alpha rounded for output
  expect(colord("rgb(0 0 0 / 6.86%)").toHex()).toBe("#00000011"); // 17.49, not 0.069 → 17.6
  expect(colord("rgba(0, 0, 0, 0.2525)").toHex()).toBe("#00000040"); // 64.39, not 0.253 → 64.5
  expect(colord({ r: 0, g: 0, b: 0, a: 1 - 0.9 }).toHex()).toBe("#0000001a"); // 25.5 rounds up
  expect(colord("rgba(0, 0, 0, 0.999)").toHex()).toBe("#000000"); // byte 255 is opaque
  expect(colord("rgba(0, 0, 0, 0.999)").isEqual("#000")).toBe(true);
  for (let x = 0; x <= 10000; x++) {
    // x / 10000 * 255 rounded half up, in integers, so float noise can't hide here
    const byte = Math.floor((x * 255 + 5000) / 10000);
    const hex = colord({ r: 0, g: 0, b: 0, a: x / 10000 }).toHex();
    if (byte < 255) expect(hex).toBe(`#000000${byte.toString(16).padStart(2, "0")}`);
    else expect(hex).toBe("#000000");
  }

  // A HEX string with an unsupported digit count is not a color.
  expect(colord("#1").isValid()).toBe(false);
  expect(colord("#12").isValid()).toBe(false);
  expect(colord("#12345").isValid()).toBe(false);
  expect(colord("#1234567").isValid()).toBe(false);
  expect(colord("#123456789").isValid()).toBe(false);
  expect(colord("#").isValid()).toBe(false);
  // Only HEX digits are accepted.
  expect(colord("#12345g").isValid()).toBe(false);
  expect(colord("#-12345").isValid()).toBe(false);
  expect(colord("# 12345").isValid()).toBe(false);
});

it("Rejects object channels that are not numeric", () => {
  // A blank or non-numeric string channel used to clamp to 0 and parse as valid,
  // as did a null or non-numeric alpha
  expect(colord({ r: "abc", g: 0, b: 0 } as never).isValid()).toBe(false);
  expect(colord({ r: "  ", g: 0, b: 0 } as never).isValid()).toBe(false);
  expect(colord({ r: 255, g: 0, b: 0, a: null } as never).isValid()).toBe(false);
  expect(colord({ r: 255, g: 0, b: 0, a: "abc" } as never).isValid()).toBe(false);
  expect(colord({ h: "abc", s: 50, l: 50 } as never).isValid()).toBe(false);
  expect(getFormat({ r: "abc", g: 0, b: 0 } as never)).toBeUndefined();
  // Numeric strings still parse, and a missing alpha still defaults to opaque
  expect(colord({ r: "255", g: "0", b: "0" } as never).toHex()).toBe("#ff0000");
  expect(colord({ r: 255, g: 0, b: 0 }).alpha()).toBe(1);
});

it("Ignores a case and extra whitespace", () => {
  expect(colord(" #0a0a0a ").toRgb()).toMatchObject({ r: 10, g: 10, b: 10, a: 1 });
  expect(colord("RGB( 10, 10, 10 )").toRgb()).toMatchObject({ r: 10, g: 10, b: 10, a: 1 });
  expect(colord(" rGb(10,10,10 )").toRgb()).toMatchObject({ r: 10, g: 10, b: 10, a: 1 });
  expect(colord("  Rgb(10, 10, 10) ").toRgb()).toMatchObject({ r: 10, g: 10, b: 10, a: 1 });
  expect(colord("  hSl(10,20%,30%,0.1)").toHsl()).toMatchObject({ h: 10, s: 20, l: 30, a: 0.1 });
  expect(colord("HsLa( 10, 20%, 30%, 1)  ").toHsl()).toMatchObject({ h: 10, s: 20, l: 30, a: 1 });
});

it("Parses shorthand alpha values", () => {
  expect(colord("rgba(0, 0, 0, .5)").alpha()).toBe(0.5);
  expect(colord("rgba(50% 50% 50% / .999%)").alpha()).toBe(0.01);
  expect(colord("hsla(0, 0%, 0%, .25)").alpha()).toBe(0.25);
});

it("Ignores invalid color formats", () => {
  // mixing prefix
  expect(colord("AbC").isValid()).toBe(false);
  expect(colord("111").isValid()).toBe(false);
  expect(colord("999999").isValid()).toBe(false);
  // no bracket
  expect(colord("rgb 10 10 10)").isValid()).toBe(false);
  expect(colord("rgb(10 10 10").isValid()).toBe(false);
  // missing commas
  expect(colord("rgb( 10 10 10 0.1 )").isValid()).toBe(false);
  expect(colord("hsl(10, 20 30)").isValid()).toBe(false);
  // mixing numbers and percentage
  expect(colord("rgb(100, 100%, 20)").isValid()).toBe(false);
  expect(colord("rgba(10%, 20, 30, 0.5)").isValid()).toBe(false);
  // mixing commas and slash
  expect(colord("rgba(10, 50, 30 / .5").isValid()).toBe(false);
  expect(colord("hsla(10, 20, 30/50%)").isValid()).toBe(false);
  // missing percent
  expect(colord("hsl(10deg, 50, 50)").isValid()).toBe(false);
  expect(colord("hsla(10, 50, 50, 0.5)").isValid()).toBe(false);
  // wrong content
  expect(colord("rgb(10, 10, 10, var(--alpha))").isValid()).toBe(false);
  expect(colord("hsl(var(--h) 10% 10%)").isValid()).toBe(false);
  // trailing decimal point
  expect(colord("rgb(1., 2, 3)").isValid()).toBe(false);
  expect(colord("rgb(., 2, 3)").isValid()).toBe(false);
  expect(colord("hsl(1., 20%, 30%)").isValid()).toBe(false);
  expect(colord("rgba(1, 2, 3, 4.)").isValid()).toBe(false);
});

it("Parses numbers with an omitted integer part", () => {
  expect(colord("rgb(.5, .5, .5)").isValid()).toBe(true);
  expect(colord("rgb(.5% .5% .5%)").isValid()).toBe(true);
  expect(colord("hsl(.5, .5%, .5%)").isValid()).toBe(true);
  expect(colord("hsl(.5deg .5% .5% / .5)").isValid()).toBe(true);
});

it("Parses numbers in scientific notation", () => {
  // https://www.w3.org/TR/css-syntax-3/#consume-number
  expect(colord("rgba(1e2, .5e1, .5e0, +.25e2%)").toRgb()).toMatchObject({
    r: 100,
    g: 5,
    b: 1,
    a: 0.25,
  });
  expect(colord("rgb(1E2 2e+1 3e-0)").toRgb()).toMatchObject({ r: 100, g: 20, b: 3, a: 1 });
  expect(colord("rgb(1e2% 50% 5e1% / 5e-1)").toRgb()).toMatchObject({
    r: 255,
    g: 128,
    b: 128,
    a: 0.5,
  });
  expect(colord("rgb(-1e1 1e3 2.55e2)").toRgb()).toMatchObject({ r: 0, g: 255, b: 255, a: 1 });
  expect(colord("hsl(1.2e2deg 5e1% 5E1%)").toHex()).toBe("#40bf40");
  expect(colord("hsla(1.2E2, 50%, 50%, 5e-1)").toHex()).toBe("#40bf4080");
  expect(colord("hsl(2.5e-1turn 50% 50%)").toHex()).toBe("#80bf40");
});

it("Ignores malformed scientific notation", () => {
  expect(colord("rgb(1e 2 3)").isValid()).toBe(false);
  expect(colord("rgb(1e+ 2 3)").isValid()).toBe(false);
  expect(colord("rgb(1.e2 2 3)").isValid()).toBe(false);
  expect(colord("rgb(1e2.5 2 3)").isValid()).toBe(false);
  expect(colord("rgb(1ee2 2 3)").isValid()).toBe(false);
  expect(colord("rgb(1e2e2 2 3)").isValid()).toBe(false);
  expect(colord("rgb(e2 2 3)").isValid()).toBe(false);
  expect(colord("rgb(1 e2 3)").isValid()).toBe(false);
  expect(colord("hsl(1edeg 50% 50%)").isValid()).toBe(false);
});

it("Clamps input numbers", () => {
  expect(colord("rgba(256, 999, -200, 2)").toRgb()).toMatchObject({ r: 255, g: 255, b: 0, a: 1 });
  expect(
    colord({
      r: NaN,
      g: -Infinity,
      b: +Infinity,
      a: 100500,
    }).toRgb()
  ).toMatchObject({ r: 0, g: 0, b: 255, a: 1 });
  expect(
    colord({
      h: NaN,
      s: -Infinity,
      l: +Infinity,
      a: 100500,
    }).toHsl()
  ).toMatchObject({ h: 0, s: 0, l: 100, a: 1 });
});

it("Clamps hue (angle) value properly", () => {
  expect(colord("hsl(361, 50%, 50%)").toHsl().h).toBe(1);
  expect(colord("hsl(-1, 50%, 50%)").toHsl().h).toBe(359);
  expect(colord({ h: 999, s: 50, l: 50 }).toHsl().h).toBe(279);
  expect(colord({ h: -999, s: 50, l: 50 }).toHsl().h).toBe(81);
  expect(colord({ h: 400, s: 50, v: 50 }).toHsv().h).toBe(40);
  expect(colord({ h: -400, s: 50, v: 50 }).toHsv().h).toBe(320);
});

it("Supports all valid CSS angle units", () => {
  // https://developer.mozilla.org/en-US/docs/Web/CSS/angle#examples
  expect(colord("hsl(90deg, 50%, 50%)").toHsl().h).toBe(90);
  expect(colord("hsl(100grad, 50%, 50%)").toHsl().h).toBe(90);
  expect(colord("hsl(.25turn, 50%, 50%)").toHsl().h).toBe(90);
  expect(colord("hsl(1.5708rad, 50%, 50%)").toHsl().h).toBe(90);
  expect(colord("hsl(-180deg, 50%, 50%)").toHsl().h).toBe(180);
  expect(colord("hsl(-200grad, 50%, 50%)").toHsl().h).toBe(180);
  expect(colord("hsl(-.5turn, 50%, 50%)").toHsl().h).toBe(180);
  expect(colord("hsl(-3.1416rad, 50%, 50%)").toHsl().h).toBe(180);
});

it.each(["90DEG", "100GRAD", ".25TURN", "1.5708RAD", "90dEg", "100gRaD", ".25tUrN", "1.5708rAd"])(
  "Parses case-insensitive HSL angle unit %s",
  (hue) => {
    expect(colord(`hsl(${hue}, 50%, 50%)`).toHsl().h).toBe(90);
    expect(colord(`hsl(${hue} 50% 50% / 50%)`).toHsl()).toEqual({
      h: 90,
      s: 50,
      l: 50,
      a: 0.5,
    });
  }
);

it("Accepts a colord instance as an input", () => {
  const instance = colord(lime.hex as string);
  expect(colord(instance).toRgb()).toMatchObject(lime.rgba);
  expect(colord(colord(instance)).toHsl()).toMatchObject(lime.hsla);
});

it("Does not crash when input has an invalid type", () => {
  const fallbackRgba = { r: 0, g: 0, b: 0, a: 1 };
  // @ts-ignore
  expect(colord().toRgb()).toMatchObject(fallbackRgba);
  // @ts-ignore
  expect(colord(null).toRgb()).toMatchObject(fallbackRgba);
  // @ts-ignore
  expect(colord(undefined).toRgb()).toMatchObject(fallbackRgba);
  // @ts-ignore
  expect(colord([1, 2, 3]).toRgb()).toMatchObject(fallbackRgba);
});

it("Does not crash when input has an invalid format", () => {
  const fallbackRgba = { r: 0, g: 0, b: 0, a: 1 };
  // @ts-ignore
  expect(colord({ w: 1, u: 2, t: 3 }).toRgb()).toMatchObject(fallbackRgba);
  expect(colord("WUT?").toRgb()).toMatchObject(fallbackRgba);
});

it("Validates an input value", () => {
  expect(colord("#ffffff").isValid()).toBe(true);
  expect(colord("#0011gg").isValid()).toBe(false);
  expect(colord("#12345").isValid()).toBe(false);
  expect(colord("#1234567").isValid()).toBe(false);
  expect(colord("abracadabra").isValid()).toBe(false);
  expect(colord("rgba(0,0,0,1)").isValid()).toBe(true);
  expect(colord("hsla(100,50%,50%,1)").isValid()).toBe(true);
  expect(colord({ r: 255, g: 255, b: 255 }).isValid()).toBe(true);
  // @ts-ignore
  expect(colord({ r: 255, g: 255, v: 255 }).isValid()).toBe(false);
  // @ts-ignore
  expect(colord({ h: 0, w: 0, l: 0 }).isValid()).toBe(false);
  // @ts-ignore
  expect(colord({ w: 1, u: 2, t: 3 }).isValid()).toBe(false);
});

it("Saturates and desaturates a color", () => {
  const instance = colord(saturationLevels[5]);
  expect(instance.saturate(0.2).toHex()).toBe(saturationLevels[7]);
  expect(instance.desaturate(0.2).toHex()).toBe(saturationLevels[3]);
  expect(instance.saturate(0.5).toHex()).toBe(saturationLevels[10]);
  expect(instance.desaturate(0.5).toHex()).toBe(saturationLevels[0]);
  expect(instance.saturate(1).toHex()).toBe(saturationLevels[10]);
  expect(instance.desaturate(1).toHex()).toBe(saturationLevels[0]);
  expect(instance.grayscale().toHex()).toBe(saturationLevels[0]);
});

it("Saturates and desaturates a color relative to its saturation", () => {
  const relative = { relative: true };
  expect(colord("hsl(0, 40%, 50%)").saturate(0.1, relative).toHsl().s).toBe(44);
  expect(colord("hsl(0, 40%, 50%)").saturate(undefined, relative).toHsl().s).toBe(44);
  expect(colord("hsl(0, 40%, 50%)").desaturate(0.5, relative).toHsl().s).toBe(20);
  expect(colord("hsl(0, 40%, 50%)").desaturate(undefined, relative).toHsl().s).toBe(36);
  expect(colord("hsl(0, 40%, 50%)").saturate(0.1, { relative: false }).toHsl().s).toBe(50);

  // Clamps to the 0-100% range
  expect(colord("hsl(0, 80%, 50%)").saturate(0.5, relative).toHsl().s).toBe(100);
  expect(colord("hsl(0, 80%, 50%)").desaturate(2, relative).toHsl().s).toBe(0);

  // A gray color has no saturation to scale
  expect(colord("#808080").saturate(0.5, relative).toHex()).toBe("#808080");
});

it("Makes a color lighter and darker", () => {
  expect(colord("hsl(100, 50%, 50%)").lighten().toHslString()).toBe("hsl(100, 50%, 60%)");
  expect(colord("hsl(100, 50%, 50%)").lighten(0.25).toHsl().l).toBe(75);
  expect(colord("hsl(100, 50%, 50%)").darken().toHslString()).toBe("hsl(100, 50%, 40%)");
  expect(colord("hsl(100, 50%, 50%)").darken(0.25).toHsl().l).toBe(25);

  expect(colord("#000").lighten(1).toHex()).toBe("#ffffff");
  expect(colord("#000").lighten(0.5).toHex()).toBe("#808080");
  expect(colord("#FFF").darken(1).toHex()).toBe("#000000");
  expect(colord("#FFF").darken(0.5).toHex()).toBe("#808080");
});

it("Makes a color lighter and darker relative to its lightness", () => {
  const relative = { relative: true };
  expect(colord("hsl(100, 50%, 50%)").lighten(0.2, relative).toHsl().l).toBe(60);
  expect(colord("hsl(100, 50%, 50%)").lighten(undefined, relative).toHsl().l).toBe(55);
  expect(colord("hsl(100, 50%, 50%)").darken(0.1, relative).toHslString()).toBe(
    "hsl(100, 50%, 45%)"
  );
  expect(colord("hsl(100, 50%, 50%)").darken(0.2, relative).toHsl().l).toBe(40);
  expect(colord("hsl(100, 50%, 50%)").lighten(0.2, { relative: false }).toHsl().l).toBe(70);

  // Clamps to the 0-100% range
  expect(colord("hsl(100, 50%, 80%)").lighten(0.5, relative).toHex()).toBe("#ffffff");
  expect(colord("hsl(100, 50%, 50%)").darken(2, relative).toHex()).toBe("#000000");

  // Black has no lightness to scale
  expect(colord("#000").lighten(0.5, relative).toHex()).toBe("#000000");
});

it("Inverts a color", () => {
  expect(colord("#000").invert().toHex()).toBe("#ffffff");
  expect(colord("#FFF").invert().toHex()).toBe("#000000");
  expect(colord("#123").invert().toHex()).toBe("#eeddcc");
});

it("Gets color brightness", () => {
  expect(colord("#000").brightness()).toBe(0);
  expect(colord("#808080").brightness()).toBe(0.5);
  expect(colord("#FFF").brightness()).toBe(1);
  expect(colord("#000").isDark()).toBe(true);
  expect(colord("#665544").isDark()).toBe(true);
  expect(colord("#888").isDark()).toBe(false);
  expect(colord("#777").isLight()).toBe(false);
  expect(colord("#aabbcc").isLight()).toBe(true);
  expect(colord("#FFF").isLight()).toBe(true);

  // isDark() and isLight() compare the exact brightness, 0.498 here, not the rounded one
  expect(colord("#7f7f7f").brightness()).toBe(0.5);
  expect(colord("#7f7f7f").isDark()).toBe(true);
  expect(colord("#7f7f7f").isLight()).toBe(false);
});

it("Rounds a brightness that is exactly half up", () => {
  // The brightness of rgb(0 177 84) is exactly 0.445, which came out as 0.44
  expect(colord({ r: 0, g: 177, b: 84 }).brightness()).toBe(0.45);

  // Every color whose brightness, (299 r + 587 g + 114 b) / 255000, is exactly half way between
  // two hundredths: for each red and green, the blue that gives k / 100 + 0.005, if there is one
  const wrong: string[] = [];
  let halves = 0;
  for (let r = 0; r <= 255; r++) {
    for (let g = 0; g <= 255; g++) {
      for (let k = 0; k < 100; k++) {
        const b = (2550 * k + 1275 - 299 * r - 587 * g) / 114;
        if (Number.isInteger(b) && b >= 0 && b <= 255) {
          halves++;
          const got = colord({ r, g, b }).brightness();
          if (got !== (k + 1) / 100) {
            wrong.push(`rgb(${r} ${g} ${b}) gave ${got}, not ${(k + 1) / 100}`);
          }
        }
      }
    }
  }

  expect(halves).toBe(6578);
  expect(wrong.slice(0, 10)).toEqual([]);
});

it("Gets an alpha channel value", () => {
  expect(colord("#000").alpha()).toBe(1);
  expect(colord("rgba(50, 100, 150, 0.5)").alpha()).toBe(0.5);
});

it("Changes an alpha channel value", () => {
  expect(colord("#000").alpha(0.25).alpha()).toBe(0.25);
  expect(colord("#FFF").alpha(0).toRgb().a).toBe(0);
});

it("Produces alpha values with up to 3 digits after the decimal point", () => {
  expect(colord("#000").alpha(0.9).alpha()).toBe(0.9);
  expect(colord("#000").alpha(0.01).alpha()).toBe(0.01);
  expect(colord("#000").alpha(0.33333333).alpha()).toBe(0.333);
  expect(colord("rgba(0, 0, 0, 0.075)").toRgbString()).toBe("rgba(0, 0, 0, 0.075)");
  expect(colord("hsla(0, 0%, 0%, 0.789)").toHslString()).toBe("hsla(0, 0%, 0%, 0.789)");
  expect(colord("hsla(0, 0%, 0%, 0.999)").toRgbString()).toBe("rgba(0, 0, 0, 0.999)");
});

it("Rounds an alpha that is exactly half up", () => {
  // 1.45% is 1.45 / 100, which comes out as 0.014499999999999999,
  // and the number 0.5005 is stored as 0.50049999999999994
  expect(colord("rgb(0 0 0 / 1.45%)").alpha()).toBe(0.015);
  expect(colord("rgba(0, 0, 0, 0.5005)").toRgbString()).toBe("rgba(0, 0, 0, 0.501)");
  expect(colord({ h: 0, s: 0, l: 0, a: 0.5005 }).toHsl().a).toBe(0.501);

  // Every alpha from 0.0005 to 0.9995 in steps of 0.001, as a number and as a percentage
  const wrong: string[] = [];
  for (let x = 0; x < 1000; x++) {
    const number = ((x + 0.5) / 1000).toFixed(4);
    const percent = ((x + 0.5) / 10).toFixed(2) + "%";
    for (const input of [`rgba(0, 0, 0, ${number})`, `rgb(0 0 0 / ${percent})`]) {
      const alpha = colord(input).alpha();
      if (alpha !== (x + 1) / 1000) wrong.push(`${input} gave ${alpha}`);
    }
  }

  expect(wrong.slice(0, 10)).toEqual([]);
});

it("Gets a hue value", () => {
  expect(colord("#000").hue()).toBe(0);
  expect(colord("hsl(90, 50%, 50%)").hue()).toBe(90);
  expect(colord("hsl(-10, 50%, 50%)").hue()).toBe(350);
});

it("Changes a hue value", () => {
  expect(colord("hsl(90, 50%, 50%)").hue(0).toHslString()).toBe("hsl(0, 50%, 50%)");
  expect(colord("hsl(90, 50%, 50%)").hue(180).toHslString()).toBe("hsl(180, 50%, 50%)");
  expect(colord("hsl(90, 50%, 50%)").hue(370).toHslString()).toBe("hsl(10, 50%, 50%)");
});

it("Rotates a hue circle", () => {
  expect(colord("hsl(90, 50%, 50%)").rotate(0).toHslString()).toBe("hsl(90, 50%, 50%)");
  expect(colord("hsl(90, 50%, 50%)").rotate(360).toHslString()).toBe("hsl(90, 50%, 50%)");
  expect(colord("hsl(90, 50%, 50%)").rotate(90).toHslString()).toBe("hsl(180, 50%, 50%)");
  expect(colord("hsl(90, 50%, 50%)").rotate(-180).toHslString()).toBe("hsl(270, 50%, 50%)");
});

it("Preserves a color with a non-integer hue while rotating", () => {
  // https://github.com/omgovich/colord/issues/123 — the hue (~150.71) must not snap to 151
  expect(colord("#03ff84").rotate(0).toHex()).toBe("#03ff84");
  expect(colord("#03ff84").rotate(360).toHex()).toBe("#03ff84");
  expect(colord("#03ff84").rotate(180).rotate(180).toHex()).toBe("#03ff84");
});

it("Checks colors for equality", () => {
  const otherColor = "#1ab2c3";
  const otherInstance = colord(otherColor);
  for (const format in lime) {
    const instance = colord(lime[format] as AnyColor);
    expect(instance.isEqual(colord(lime["hex"] as AnyColor))).toBe(true);
    expect(instance.isEqual(colord(lime["rgb"] as AnyColor))).toBe(true);
    expect(instance.isEqual(colord(lime["rgbString"] as AnyColor))).toBe(true);
    expect(instance.isEqual(colord(lime["hsl"] as AnyColor))).toBe(true);
    expect(instance.isEqual(colord(lime["hslString"] as AnyColor))).toBe(true);
    expect(instance.isEqual(colord(lime["hsv"] as AnyColor))).toBe(true);
    expect(instance.isEqual(otherInstance)).toBe(false);
    expect(instance.isEqual(lime["hex"] as AnyColor)).toBe(true);
    expect(instance.isEqual(lime["rgb"] as AnyColor)).toBe(true);
    expect(instance.isEqual(lime["rgbString"] as AnyColor)).toBe(true);
    expect(instance.isEqual(lime["hsl"] as AnyColor)).toBe(true);
    expect(instance.isEqual(lime["hslString"] as AnyColor)).toBe(true);
    expect(instance.isEqual(lime["hsv"] as AnyColor)).toBe(true);
    expect(instance.isEqual(otherColor)).toBe(false);
  }
});

it("Keeps every HEX alpha byte intact through the core conversions", () => {
  for (let byte = 0; byte < 256; byte++) {
    const hex8 = `#3366cc${byte.toString(16).padStart(2, "0")}`;
    const color = colord(hex8);
    const alpha = color.alpha();

    // Whatever the alpha is printed as, it has to stand for the byte it came from
    expect(round(alpha * 255)).toBe(byte);

    // Every core model reports that same alpha, and reading any of them back
    // yields it again — an alpha never drifts by travelling through a notation
    const notations: AnyColor[] = [
      color.toHex(),
      color.toRgb(),
      color.toRgbString(),
      color.toHsl(),
      color.toHslString(),
      color.toHsv(),
    ];

    expect(color.toRgb().a).toBe(alpha);
    expect(color.toHsl().a).toBe(alpha);
    expect(color.toHsv().a).toBe(alpha);

    for (const notation of notations) {
      expect(colord(notation).alpha()).toBe(alpha);
      expect(round(colord(notation).alpha() * 255)).toBe(byte);
    }

    // RGB carries the channels losslessly too, so the whole color survives it
    expect(colord(color.toRgb()).toHex()).toBe(color.toHex());
    expect(colord(color.toRgbString()).toHex()).toBe(color.toHex());
  }
});

it("Shortens an alpha value only when the short form means the same byte", () => {
  // https://github.com/omgovich/colord/issues/97
  expect(colord("#cc88").toHex()).toBe("#cccc8888");

  for (let byte = 0; byte < 256; byte++) {
    const hex8 = `#000000${byte.toString(16).padStart(2, "0")}`;
    const short = round(byte / 255, 2);
    // 101 of the 256 bytes are expressible in two digits and have always been
    // printed that way; the other 155 need all three to point back at the byte
    const expected = round(short * 255) === byte ? short : round(byte / 255, 3);
    expect(colord(hex8).alpha()).toBe(expected);
  }

  // An alpha that is not an 8-bit ratio is never pulled to a shorter value
  for (let permille = 0; permille <= 1000; permille++) {
    const value = round(permille / 1000, 3);
    expect(colord(`rgba(0, 0, 0, ${value})`).alpha()).toBe(value);
    expect(colord({ r: 0, g: 0, b: 0, a: value }).toRgb().a).toBe(value);
  }

  // The rule is about the value, not about the notation it arrived in: an 8-bit
  // ratio handed over directly is the same alpha as the HEX byte, and prints alike.
  // This is a change from 2.10.0, where the two disagreed — `#00000080` said 0.5
  // and `{ a: 128 / 255 }` said 0.502, for one and the same color.
  for (let byte = 0; byte < 256; byte++) {
    const exact = byte / 255;
    const fromHex = colord(`#000000${byte.toString(16).padStart(2, "0")}`).alpha();
    expect(colord({ r: 0, g: 0, b: 0, a: exact }).alpha()).toBe(fromHex);
    expect(colord(`rgba(0, 0, 0, ${exact})`).alpha()).toBe(fromHex);
  }
});

it("Never emits an alpha value longer than 3 digits after the decimal point", () => {
  // Every one of these needs rounding on the way out: raw 8-bit ratios, the
  // classic float noise, and thirds that never terminate
  const uglyAlphas = [
    1 / 255,
    128 / 255,
    254 / 255,
    1 / 3,
    2 / 3,
    0.1 + 0.2,
    0.123456789,
    0.0039000000000000003,
    Math.PI / 4,
  ];

  const inputs: AnyColor[] = [];
  for (const alpha of uglyAlphas) {
    inputs.push({ r: 51, g: 102, b: 204, a: alpha });
    inputs.push(`rgba(51, 102, 204, ${alpha})`);
    inputs.push(`hsla(210, 60%, 50%, ${alpha})`);
    inputs.push(`hsl(210 60% 50% / ${alpha})`);
  }
  for (const input of inputs) {
    // Manipulations must not reintroduce the precision the parser dropped
    for (const color of [
      colord(input),
      colord(input).lighten(1 / 3),
      colord(input).alpha(colord(input).alpha() * (2 / 3)),
      colord(input).invert(),
    ]) {
      for (const value of [color.alpha(), color.toRgb().a, color.toHsl().a, color.toHsv().a]) {
        expect(round(value, 3)).toBe(value);
      }
      // Nothing a serializer prints carries a longer fraction, alpha included
      for (const string of [color.toRgbString(), color.toHslString(), color.toHex()]) {
        expect(string).not.toMatch(/\.\d{4}/);
      }
    }
  }
});

it("Generates a random color", () => {
  expect(random()).toBeInstanceOf(Colord);
  expect(random().toHex()).not.toBe(random().toHex());
});

it("Gets an input color format", () => {
  expect(getFormat("#000")).toBe("hex");
  expect(getFormat("rgb(128, 128, 128)")).toBe("rgb");
  expect(getFormat("rgba(50% 50% 50% / 50%)")).toBe("rgb");
  expect(getFormat("rgb(50% 128 50%)")).toBe("rgb");
  expect(getFormat("hsl(180, 50%, 50%)")).toBe("hsl");
  expect(getFormat("hsl(180 50 50)")).toBe("hsl");
  expect(getFormat({ r: 128, g: 128, b: 128, a: 0.5 })).toBe("rgb");
  expect(getFormat({ h: 180, s: 50, l: 50, a: 0.5 })).toBe("hsl");
  expect(getFormat({ h: 180, s: 50, v: 50, a: 0.5 })).toBe("hsv");
  expect(getFormat("disco-dancing")).toBeUndefined();
  // @ts-ignore
  expect(getFormat({ w: 1, u: 2, t: 3 })).toBeUndefined();
});

it("Accepts a plugin passed as an ES module namespace, and registers it once", () => {
  const plugin: Plugin = jest.fn();
  // `require()` returns `{ default: plugin }` in resolvers that map it to the ES module build
  const namespace = { default: plugin } as unknown as Plugin;
  extend([namespace]);
  extend([plugin, namespace]);
  expect(plugin).toHaveBeenCalledTimes(1);
});
