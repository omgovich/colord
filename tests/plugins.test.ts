import { colord, getFormat, extend, Colord, AnyColor, LabColor, XyzColor } from "../src/";
import { round } from "../src/helpers";
import a11yPlugin from "../src/plugins/a11y";
import cmykPlugin from "../src/plugins/cmyk";
import harmoniesPlugin, { HarmonyType } from "../src/plugins/harmonies";
import hwbPlugin from "../src/plugins/hwb";
import labPlugin from "../src/plugins/lab";
import lchPlugin from "../src/plugins/lch";
import minifyPlugin from "../src/plugins/minify";
import oklabPlugin from "../src/plugins/oklab";
import oklchPlugin from "../src/plugins/oklch";
import mixPlugin from "../src/plugins/mix";
import namesPlugin from "../src/plugins/names";
import xyzPlugin from "../src/plugins/xyz";

describe("a11y", () => {
  extend([a11yPlugin]);

  it("Returns the perceived luminance of a color", () => {
    expect(colord("#000000").luminance()).toBe(0);
    expect(colord("#e42189").luminance()).toBe(0.19);
    expect(colord("#ff0000").luminance()).toBe(0.21);
    expect(colord("#808080").luminance()).toBe(0.22);
    expect(colord("#aabbcc").luminance()).toBe(0.48);
    expect(colord("#ccddee").luminance()).toBe(0.71);
    expect(colord("#ffffff").luminance()).toBe(1);
  });

  it("Calculates a contrast ratio for a color pair", () => {
    // https://webaim.org/resources/contrastchecker/
    expect(colord("#000000").contrast()).toBe(21);
    expect(colord("#ffffff").contrast("#000000")).toBe(21);
    expect(colord("#777777").contrast()).toBe(4.47);
    expect(colord("#ff0000").contrast()).toBe(3.99);
    expect(colord("#00ff00").contrast()).toBe(1.37);
    expect(colord("#2e2e2e").contrast()).toBe(13.57);
    expect(colord("#0079ad").contrast()).toBe(4.84);
    expect(colord("#0079ad").contrast("#2e2e2e")).toBe(2.8);
    expect(colord("#e42189").contrast("#0d0330")).toBe(4.54);
    expect(colord("#fff4cc").contrast("#3a1209")).toBe(15);
    expect(colord("#fff4cc").contrast(colord("#3a1209"))).toBe(15);
  });

  it("Gives the same contrast ratio whichever color of the pair comes first", () => {
    // RGB channels of these colors are fractional:
    // hsl(258 24% 36%) is { r: 82.9872, g: 69.768, b: 113.832 }
    expect(colord("hsl(258 24% 36%)").contrast("hsl(13 62% 77%)")).toBe(4.49);
    expect(colord("hsl(13 62% 77%)").contrast("hsl(258 24% 36%)")).toBe(4.49);
    expect(colord("hsl(197 97% 7%)").contrast(colord("hsl(186 82% 80%)"))).toBe(13.73);
    expect(colord("hsl(186 82% 80%)").contrast(colord("hsl(197 97% 7%)"))).toBe(13.73);
  });

  it("Check readability", () => {
    // https://webaim.org/resources/contrastchecker/
    expect(colord("#000").isReadable()).toBe(true);
    expect(colord("#777777").isReadable()).toBe(false);
    expect(colord("#e60000").isReadable("#ffff47")).toBe(true);
    expect(colord("#af085c").isReadable("#000000")).toBe(false);
    expect(colord("#af085c").isReadable("#000000", { size: "large" })).toBe(true);
    expect(colord("#d53987").isReadable("#000000")).toBe(true);
    expect(colord("#d53987").isReadable("#000000", { level: "AAA" })).toBe(false);
    expect(colord("#e9dddd").isReadable("#864b7c", { level: "AA" })).toBe(true);
    expect(colord("#e9dddd").isReadable("#864b7c", { level: "AAA" })).toBe(false);
    expect(colord("#e9dddd").isReadable("#864b7c", { level: "AAA", size: "large" })).toBe(true);
    expect(colord("#e9dddd").isReadable("#67325e", { level: "AAA" })).toBe(true);
    expect(colord("#e9dddd").isReadable(colord("#67325e"), { level: "AAA" })).toBe(true);
    // A pair just below a threshold fails in both directions
    expect(colord("hsl(258 24% 36%)").isReadable("hsl(13 62% 77%)")).toBe(false);
    expect(colord("hsl(13 62% 77%)").isReadable("hsl(258 24% 36%)")).toBe(false);
  });
});

describe("cmyk", () => {
  extend([cmykPlugin]);

  it("Parses CMYK color object", () => {
    expect(colord({ c: 0, m: 0, y: 0, k: 100 }).toHex()).toBe("#000000");
    expect(colord({ c: 16, m: 8, y: 0, k: 20, a: 1 }).toHex()).toBe("#abbccc");
    expect(colord({ c: 51, m: 47, y: 0, k: 33, a: 0.5 }).toHex()).toBe("#545bab80");
    expect(colord({ c: 0, m: 0, y: 0, k: 0, a: 1 }).toHex()).toBe("#ffffff");
  });

  it("Parses CMYK color string", () => {
    expect(colord("device-cmyk(0% 0% 0% 100%)").toHex()).toBe("#000000");
    expect(colord("device-cmyk(0% 61% 72% 0% / 50%)").toHex()).toBe("#ff634780");
    expect(colord("device-cmyk(0 0.61 0.72 0 / 0.5)").toHex()).toBe("#ff634780");
    expect(colord("device-cmyk(0 6.1e-1 7.2E1% 0 / 5e1%)").toHex()).toBe("#ff634780");
  });

  it("Keeps fractional RGB channels when parsing CMYK", () => {
    // Rounding 1.275 and 2.55 to 1 and 3 would turn 50% cyan into 67%.
    const color = colord("device-cmyk(50% 0% 0% 99%)");
    expect(color.toCmykString()).toBe("device-cmyk(50% 0% 0% 99%)");
    expect(colord({ c: 0, m: 0, y: 0, k: 90 }).lighten().toHex()).toBe("#333333");
  });

  it("Converts a color to CMYK object", () => {
    // https://htmlcolors.com/color-converter
    expect(colord("#000000").toCmyk()).toMatchObject({ c: 0, m: 0, y: 0, k: 100, a: 1 });
    expect(colord("#ff0000").toCmyk()).toMatchObject({ c: 0, m: 100, y: 100, k: 0, a: 1 });
    expect(colord("#00ffff").toCmyk()).toMatchObject({ c: 100, m: 0, y: 0, k: 0, a: 1 });
    expect(colord("#665533").toCmyk()).toMatchObject({ c: 0, m: 17, y: 50, k: 60, a: 1 });
    expect(colord("#feacfa").toCmyk()).toMatchObject({ c: 0, m: 32, y: 2, k: 0, a: 1 });
    expect(colord("#ffffff").toCmyk()).toMatchObject({ c: 0, m: 0, y: 0, k: 0, a: 1 });
  });

  it("Converts a color to CMYK string", () => {
    // https://en.wikipedia.org/wiki/CMYK_color_model
    expect(colord("#999966").toCmykString()).toBe("device-cmyk(0% 0% 33% 40%)");
    expect(colord("#99ffff").toCmykString()).toBe("device-cmyk(40% 0% 0% 0%)");
    expect(colord("#00336680").toCmykString()).toBe("device-cmyk(100% 50% 0% 60% / 0.5)");
  });

  it("Rounds a channel that is exactly half up", () => {
    // 255 * (1 - 90 / 100) used to come out as 25.499999999999993 and was rounded down
    expect(colord("device-cmyk(0% 0% 0% 90%)").toHex()).toBe("#1a1a1a");
    expect(colord({ c: 90, m: 0, y: 0, k: 0 }).toHex()).toBe("#1affff");
    // fractional percents: 255 * 12.8% * 78.125% is exactly 25.5 too
    expect(colord("device-cmyk(87.2% 87.2% 87.2% 21.875%)").toHex()).toBe("#1a1a1a");
    expect(colord({ c: 87.2, m: 87.2, y: 87.2, k: 21.875 }).toHex()).toBe("#1a1a1a");

    // CMYK to sRGB in integer arithmetic, the percents of c and k and halves rounded up
    const wrong: string[] = [];
    for (let c = 0; c <= 100; c++) {
      for (let k = 0; k <= 100; k++) {
        const exact = Math.floor((255 * (100 - c) * (100 - k) + 5000) / 10000);
        const got = colord({ c, m: c, y: c, k }).toRgb();
        if (got.r !== exact || got.g !== exact || got.b !== exact) {
          wrong.push(
            `{ c: ${c}, m: ${c}, y: ${c}, k: ${k} } gave ${got.r} ${got.g} ${got.b}, not ${exact}`
          );
        }
      }
    }

    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it("Rounds a CMYK percent that is exactly half up", () => {
    // c of #050808 is 3 / 8 = 37.5%, which used to come out as 37.499999999999865
    expect(colord("#050808").toCmyk()).toMatchObject({ c: 38, m: 0, y: 0, k: 97 });
    expect(colord("#080508").toCmykString()).toBe("device-cmyk(0% 38% 0% 97%)");
    // fractional channels: c of rgb(3.4 8 8) is 4.6 / 8 = 57.5%
    expect(colord({ r: 3.4, g: 8, b: 8 }).toCmyk()).toMatchObject({ c: 58 });
    expect(colord("rgb(3.4 8 8)").toCmykString()).toBe("device-cmyk(58% 0% 0% 97%)");

    // c, m and y in integer arithmetic: 100 * (max - channel) / max, halves rounded up
    const wrong: string[] = [];
    for (let max = 1; max <= 255; max++) {
      for (let r = 0; r <= max; r++) {
        const exact = Math.floor((200 * (max - r) + max) / (2 * max));
        const { c } = colord({ r, g: max, b: max }).toCmyk();
        if (c !== exact) wrong.push(`rgb(${r} ${max} ${max}) gave c: ${c}, not ${exact}`);
      }
    }

    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it("Rounds a key that is exactly half up", () => {
    // { h: 0, s: 0, v: 98.5 } is rgb(251.175 251.175 251.175), whose k came out as 1.4999999999999902
    expect(colord({ h: 0, s: 0, v: 98.5 }).toCmyk()).toMatchObject({ k: 2 });
    expect(colord("rgb(251.175 251.175 251.175)").toCmykString()).toBe("device-cmyk(0% 0% 0% 2%)");

    // Every key from 0.5% to 99.5% in steps of 1%.
    const wrong: string[] = [];
    for (let x = 0; x < 100; x++) {
      const { k } = colord({ h: 0, s: 0, v: 100 - (x + 0.5) }).toCmyk();
      if (k !== x + 1) wrong.push(`v ${100 - (x + 0.5)} gave k ${k}`);
    }

    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it("Supported by `getFormat`", () => {
    expect(getFormat({ c: 0, m: 0, y: 0, k: 100 })).toBe("cmyk");
  });
});

describe("harmonies", () => {
  extend([harmoniesPlugin]);

  const check = (type: HarmonyType | undefined, input: string, expected: string[]) => {
    const harmonies = colord(input).harmonies(type);
    const hexes = harmonies.map((value) => value.toHex());
    return expect(hexes).toEqual(expected);
  };

  it("Generates harmony colors", () => {
    check(undefined, "#ff0000", ["#ff0000", "#00ffff"]); // "complementary"
    check("analogous", "#ff0000", ["#ff0080", "#ff0000", "#ff8000"]);
    check("complementary", "#ff0000", ["#ff0000", "#00ffff"]);
    check("double-split-complementary", "#ff0000", [
      "#ff0080",
      "#ff0000",
      "#ff8000",
      "#00ff80",
      "#0080ff",
    ]);
    check("rectangle", "#ff0000", ["#ff0000", "#ffff00", "#00ffff", "#0000ff"]);
    check("tetradic", "#ff0000", ["#ff0000", "#80ff00", "#00ffff", "#8000ff"]);
    check("triadic", "#ff0000", ["#ff0000", "#00ff00", "#0000ff"]);
    check("split-complementary", "#ff0000", ["#ff0000", "#00ff80", "#0080ff"]);
  });

  it("Preserves an input color with a non-integer hue", () => {
    // https://github.com/omgovich/colord/issues/123 — hue rounding used to mutate the input color
    check("analogous", "#03ff84", ["#03ff06", "#03ff84", "#03fcff"]);
    check("complementary", "#03ff84", ["#03ff84", "#ff037e"]);
    check("double-split-complementary", "#03ff84", [
      "#03ff06",
      "#03ff84",
      "#03fcff",
      "#ff03fc",
      "#ff0603",
    ]);
    check("rectangle", "#03ff84", ["#03ff84", "#037eff", "#ff037e", "#ff8403"]);
    check("tetradic", "#03ff84", ["#03ff84", "#0603ff", "#ff037e", "#fcff03"]);
    check("triadic", "#03ff84", ["#03ff84", "#8403ff", "#ff8403"]);
    check("split-complementary", "#03ff84", ["#03ff84", "#ff03fc", "#ff0603"]);
  });
});

describe("hwb", () => {
  extend([hwbPlugin]);

  it("Parses HWB color object", () => {
    expect(colord({ h: 0, w: 0, b: 100 }).toHex()).toBe("#000000");
    expect(colord({ h: 210, w: 67, b: 20, a: 1 }).toHex()).toBe("#abbbcc");
    expect(colord({ h: 236, w: 33, b: 33, a: 0.5 }).toHex()).toBe("#545aab80");
    expect(colord({ h: 0, w: 100, b: 0, a: 1 }).toHex()).toBe("#ffffff");
  });

  it("Normalizes whiteness + blackness over 100% to an achromatic gray", () => {
    // https://www.w3.org/TR/css-color-4/#hwb-to-rgb
    // When w + b >= 100% the color is gray with value w / (w + b).
    expect(colord({ h: 120, w: 70, b: 70 }).toHex()).toBe("#808080");
    expect(colord({ h: 200, w: 100, b: 100 }).toHex()).toBe("#808080");
    expect(colord({ h: 0, w: 50, b: 60 }).toHex()).toBe("#747474");
    // Blackness of exactly 100% is gray too when whiteness is non-zero, not black
    expect(colord({ h: 0, w: 50, b: 100 }).toHex()).toBe("#555555");
    // The string parser goes through the same normalization and keeps the alpha
    expect(colord("hwb(120 70% 70% / 50%)").toRgbString()).toBe("rgba(128, 128, 128, 0.5)");
  });

  it("Converts a color to HWB object", () => {
    // https://htmlcolors.com/color-converter
    expect(colord("#000000").toHwb()).toMatchObject({ h: 0, w: 0, b: 100, a: 1 });
    expect(colord("#ff0000").toHwb()).toMatchObject({ h: 0, w: 0, b: 0, a: 1 });
    expect(colord("#00ffff").toHwb()).toMatchObject({ h: 180, w: 0, b: 0, a: 1 });
    expect(colord("#665533").toHwb()).toMatchObject({ h: 40, w: 20, b: 60, a: 1 });
    expect(colord("#feacfa").toHwb()).toMatchObject({ h: 303, w: 67, b: 0, a: 1 });
    expect(colord("#ffffff").toHwb()).toMatchObject({ h: 0, w: 100, b: 0, a: 1 });
    // A hue that rounds up to 360 must wrap to 0 like everywhere else, and must
    // agree with the other models — HWB reads the very same hue as HSL.
    const red = colord({ r: 120, g: 0, b: 1 });
    expect(red.toHwb()).toMatchObject({ h: 0 });
    expect(red.toHwb().h).toBe(red.toHsl().h);
    expect(red.toHwbString()).toBe("hwb(0 0% 53%)");
    expect(colord({ h: 360, w: 0, b: 0 }).toHwb()).toMatchObject({ h: 0 });
    expect(colord("hwb(360 0% 0%)").toHwbString()).toBe("hwb(0 0% 0%)");
  });

  it("Parses HWB color string", () => {
    // https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/hwb()
    // https://en.wikipedia.org/wiki/HWB_color_model
    // The green channel of hwb(194 0% 0%) is exactly 195.5, which rounds up
    expect(colord("hwb(194 0% 0%)").toHex()).toBe("#00c4ff");
    expect(colord("hwb(194 0% 0% / .5)").toHex()).toBe("#00c4ff80");
    expect(colord("hwb(-90deg 40% 40% / 50%)").toHex()).toBe("#80669980");
    expect(colord("hwb(-9e1deg 4e1% 4E1% / 5e-1)").toHex()).toBe("#80669980");
    // Whiteness and blackness may be plain numbers (40 = 40%)
    expect(colord("hwb(-90deg 40 40)").toHex()).toBe("#806699");
    expect(colord("hwb(194 0 0% / .5)").toHex()).toBe("#00c4ff80");
  });

  it("Rounds a hue that is exactly half up", () => {
    // The hue of rgb(0 120 5) is 122.5, which came out as 122.49999999999999 and was rounded down
    expect(colord({ r: 0, g: 120, b: 5 }).toHwb()).toEqual({ h: 123, w: 0, b: 53, a: 1 });
    expect(colord({ r: 0, g: 120, b: 5 }).toHwbString()).toBe("hwb(123 0% 53%)");
    expect(colord({ r: 0, g: 120, b: 7 }).toHwb().h).toBe(124);
  });

  it("Rounds a whiteness and a blackness that are exactly half up", () => {
    // The whiteness of hwb(0 0.5% 0%) and the blackness of hwb(0 0% 1.5%) came out as
    // 0.49999999999999994 and 1.4999999999999858
    expect(colord("hwb(0 0.5% 0%)").toHwbString()).toBe("hwb(0 1% 0%)");
    expect(colord("hwb(0 0% 1.5%)").toHwbString()).toBe("hwb(0 0% 2%)");

    // Every whiteness and blackness from 0.5% to 89.5% in steps of 1%, next to 0% and 10%
    const wrong: string[] = [];
    for (let x = 0; x < 90; x++) {
      for (const other of [0, 10]) {
        const { w } = colord({ h: 0, w: x + 0.5, b: other }).toHwb();
        const { b } = colord({ h: 0, w: other, b: x + 0.5 }).toHwb();
        if (w !== x + 1) wrong.push(`hwb(0 ${x + 0.5}% ${other}%) gave w ${w}`);
        if (b !== x + 1) wrong.push(`hwb(0 ${other}% ${x + 0.5}%) gave b ${b}`);
      }
    }

    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it("Rounds a channel that is exactly half up", () => {
    // 25.5 used to come out of the conversion as 25.499999999999996 and was rounded down
    expect(colord("hwb(0 10% 0%)").toHex()).toBe("#ff1a1a");
    expect(colord({ h: 120, w: 10, b: 0 }).toRgb()).toMatchObject({ r: 26, g: 255, b: 26 });

    // hwb() to sRGB in integer arithmetic, the channels in 1 / 6000 and halves rounded up
    const hwbToRgbExact = (h: number, w: number, b: number): number[] =>
      [0, 8, 4].map((n) => {
        const k = (30 * n + h) % 360;
        const m = Math.max(-30, Math.min(k - 90, 270 - k, 30));
        // the pure hue channel is (30 - m) / 60, and w and b are percents
        return Math.floor((255 * ((30 - m) * (100 - w - b) + 60 * w) + 3000) / 6000);
      });

    // Every hwb() of whole percents at the hues 0, 30, ... 330, where w + b is below 100%
    const wrong: string[] = [];
    for (let h = 0; h < 360; h += 30) {
      for (let w = 0; w < 100; w++) {
        for (let b = 0; w + b < 100; b++) {
          const got = colord({ h, w, b }).toRgb();
          const exact = hwbToRgbExact(h, w, b);
          if (got.r !== exact[0] || got.g !== exact[1] || got.b !== exact[2]) {
            wrong.push(`hwb(${h} ${w}% ${b}%) gave ${[got.r, got.g, got.b]}, not ${exact}`);
          }
        }
      }
    }

    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it("Rounds the gray of a whiteness and blackness of 100% or more that is exactly half up", () => {
    // 255 * 10.1 / 101 is exactly 25.5, in floats it was 25.499999999999996
    expect(colord("hwb(0 10.1% 90.9%)").toHex()).toBe("#1a1a1a");
    expect(colord("hwb(0 10% 90%)").toHex()).toBe("#1a1a1a");

    // The gray is 255 * w / (w + b). Every w and b in steps of 0.1% (w10 and b10 are tenths of a percent)
    // at or above 100% whose gray is a whole number or a half, in integer arithmetic with halves rounded up
    const wrong: string[] = [];
    for (let w10 = 1; w10 <= 1000; w10++) {
      for (let b10 = Math.max(1000 - w10, 1); b10 <= 1000; b10++) {
        if ((510 * w10) % (w10 + b10) !== 0) continue;
        const exact = Math.floor((510 * w10 + (w10 + b10)) / (2 * (w10 + b10)));
        const got = colord({ h: 0, w: w10 / 10, b: b10 / 10 }).toRgb();
        if (got.r !== exact || got.g !== exact || got.b !== exact) {
          wrong.push(`hwb(0 ${w10 / 10}% ${b10 / 10}%) gave ${got.r}, not ${exact}`);
        }
      }
    }

    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it("Ignores invalid syntax", () => {
    // comma syntax is not documented
    expect(colord("hwb(194, 0%, 0%, .5)").isValid()).toBe(false);
  });

  it("Converts a color to HWB string", () => {
    // https://en.wikipedia.org/wiki/HWB_color_model
    expect(colord("#999966").toHwbString()).toBe("hwb(60 40% 40%)");
    expect(colord("#99ffff").toHwbString()).toBe("hwb(180 60% 0%)");
    expect(colord("#00336680").toHwbString()).toBe("hwb(210 0% 60% / 0.5)");
  });

  it("Supports all valid CSS angle units", () => {
    // https://developer.mozilla.org/en-US/docs/Web/CSS/angle
    expect(colord("hwb(90deg 20% 20%)").toHwb().h).toBe(90);
    expect(colord("hwb(100grad 20% 20%)").toHwb().h).toBe(90);
    expect(colord("hwb(1.25turn 20% 20%)").toHwb().h).toBe(90);
    expect(colord("hwb(1.5708rad 20% 20%)").toHwb().h).toBe(90);
  });

  it.each(["90DEG", "100GRAD", ".25TURN", "1.5708RAD", "90dEg", "100gRaD", ".25tUrN", "1.5708rAd"])(
    "Parses case-insensitive HWB angle unit %s",
    (hue) => {
      expect(colord(`hwb(${hue} 20% 20%)`).toHwb().h).toBe(90);
    }
  );

  it("Supported by `getFormat`", () => {
    expect(getFormat("hwb(180deg 50% 50%)")).toBe("hwb");
    expect(getFormat("hwb(180 50 50)")).toBe("hwb");
    expect(getFormat({ h: 0, w: 0, b: 100 })).toBe("hwb");
  });
});

describe("lab", () => {
  extend([labPlugin]);

  it("Parses CIE LAB color object", () => {
    // https://cielab.xyz/colorconv/
    expect(colord({ l: 100, a: 0, b: 0 }).toHex()).toBe("#ffffff");
    expect(colord({ l: 0, a: 0, b: 0 }).toHex()).toBe("#000000");
    expect(colord({ l: 54.29, a: 80.81, b: 69.89 }).toHex()).toBe("#ff0000");
    expect(colord({ l: 15.05, a: 6.68, b: 14.59, alpha: 0.5 }).toHex()).toBe("#33221180");
    expect(colord({ l: 50.93, a: 64.96, b: -6.38, alpha: 1 }).toHex()).toBe("#d53987");
    // L above 100 is clamped to 100, the same as in `lab()` strings
    expect(colord({ l: 130, a: -60, b: 60 }).toHex()).toBe("#96ff80");
  });

  it("Parses CIE LAB color string", () => {
    // https://www.w3.org/TR/css-color-4/#specifying-lab-lch
    expect(colord("lab(100% 0 0)").toHex()).toBe("#ffffff");
    expect(colord("lab(0% 0 0 / 0)").toHex()).toBe("#00000000");
    expect(colord("lab(54.29% 80.81 69.89)").toHex()).toBe("#ff0000");
    expect(colord("lab(15.05% 6.68 14.59 / 0.5)").toHex()).toBe("#33221180");
    expect(colord("lab(74.97% -3.4 -10.7 / 100%)").toHex()).toBe("#aabbcc");
    expect(colord("LAB( 54.29%   80.81 69.89 /50% )").toHex()).toBe("#ff000080");
    expect(colord("lab(5.429e1% 8.081e1 6.989E1 / 5e1%)").toHex()).toBe("#ff000080");
    // Lightness may be a plain number and the axes percentages (100% = 125)
    expect(colord("lab(50.93 64.96 -6.38)").toHex()).toBe("#d53987");
    expect(colord("lab(50.93% 51.968% -5.104%)").toHex()).toBe("#d53987");
    // L above 100 is clamped to 100 at parse time
    expect(colord("lab(130% -60 60)").toHex()).toBe("#96ff80");
    expect(colord("lab(130 -60 60)").toHex()).toBe("#96ff80");
  });

  it("Does not parse invalid CIE LAB color strings", () => {
    expect(colord("lab(50% 40)").isValid()).toBe(false);
    expect(colord("lab(50%, 40, 60)").isValid()).toBe(false);
    expect(colord("lab(50% 40 60 0.5)").isValid()).toBe(false);
    expect(colord("lab(50% 40deg 60)").isValid()).toBe(false);
  });

  it("Converts a color to CIE LAB object", () => {
    // https://cielab.xyz/colorconv/
    expect(colord("#ffffff").toLab()).toMatchObject({ l: 100, a: 0, b: 0, alpha: 1 });
    expect(colord("#00000000").toLab()).toMatchObject({ l: 0, a: 0, b: 0, alpha: 0 });
    expect(colord("#ff0000").toLab()).toMatchObject({ l: 54.29, a: 80.81, b: 69.89, alpha: 1 });
    expect(colord("#00ff00").toLab()).toMatchObject({ l: 87.82, a: -79.29, b: 80.99, alpha: 1 });
    expect(colord("#ffff00").toLab()).toMatchObject({ l: 97.61, a: -15.75, b: 93.39, alpha: 1 });
    expect(colord("#aabbcc").toLab()).toMatchObject({ l: 74.97, a: -3.4, b: -10.7, alpha: 1 });
    expect(colord("#33221180").toLab()).toMatchObject({ l: 15.05, a: 6.68, b: 14.59, alpha: 0.5 });
    expect(colord("#d53987").toLab()).toMatchObject({ l: 50.93, a: 64.96, b: -6.38, alpha: 1 });
  });

  it("Converts a color to CIE LAB string (CSS functional notation)", () => {
    expect(colord("#ffffff").toLabString()).toBe("lab(100 0 0)");
    expect(colord("#00000080").toLabString()).toBe("lab(0 0 0 / 0.5)");
    expect(colord("#c65d06ed").toLabString()).toBe("lab(52.31 40.04 60.1 / 0.93)");
    expect(colord("#aabbcc").toLabString()).toBe("lab(74.97 -3.4 -10.7)");
    expect(colord(colord("#d53987").toLabString()).toHex()).toBe("#d53987");
  });

  it("Calculates the the perceived color difference", () => {
    /**
     * Test results: https://cielab.xyz/colordiff.php
     *
     * All tests done using RGB.
     * Inner state is RGB, it is discrete thus all model transformations become discrete
     * and some accuracy is lost.
     *
     * After migrating the state to XYZ or handling the rounding problem, tests using other color models should be added.
     */
    expect(colord("#3296fa").delta("#197dc8")).toBe(0.099);
    expect(colord("#faf0c8").delta("#fff")).toBe(0.145);
    expect(colord("#afafaf").delta("#b4b4b4")).toBe(0.014);
    expect(colord("#000").delta("#fff")).toBe(1);
    expect(colord("#000").delta("#c8cdd7")).toBe(0.737);
    expect(colord("#c8cdd7").delta("#000")).toBe(0.737);
    expect(colord("#f4f4f4").delta("#fafafa")).toBe(0.012);
    expect(colord("#f4f4f4").delta("#f4f4f4")).toBe(0);
    // A pair whose mean hue lands in the blue region (~275°), where the CIEDE2000
    // rotation term is the only thing separating a correct implementation from a
    // wrong one. See `delta-e00.test.ts` for the reference data behind the formula.
    expect(colord("#e0ffff").delta("#ffc0e0")).toBe(0.312);
  });

  it("Calculates the difference from the unrounded LAB colors", () => {
    // CIEDE2000 of the LAB colors that the CSS Color 4 sample code gives, divided by 100:
    // 0.0044754, 0.0085393, 0.6084774 and 0.8655209
    expect(colord("#5511ff").delta("#5814ff")).toBe(0.004);
    expect(colord("#112299").delta("#14259c")).toBe(0.009);
    expect(colord("#bbaa44").delta("#7766cc")).toBe(0.608);
    expect(colord("#111199").delta("#22ffaa")).toBe(0.866);
  });

  it("Supported by `getFormat`", () => {
    expect(getFormat({ l: 50, a: 0, b: 0, alpha: 1 })).toBe("lab");
    expect(getFormat("lab(50% 0 0)")).toBe("lab");
  });
});

describe("lch", () => {
  extend([lchPlugin]);

  it("Rounds a hue just below a half down", () => {
    // The hue of #e28a2f is 63.70499999914247, which the 1e-9 that makes an exact half of
    // hsl() round up would have rounded up too
    expect(colord("#e28a2f").toLch().h).toBe(63.7);
  });

  it("Takes the chroma and hue from the unrounded Lab axes", () => {
    // Reference values from the CSS Color 4 sample code: #277985 has the chroma 26.331207,
    // #9d7f74 the hue 44.831311 and #000001 the hue 285.247657
    expect(colord("#277985").toLch().c).toBe(26.33);
    expect(colord("#9d7f74").toLch().h).toBe(44.83);
    expect(colord("#000001").toLchString()).toBe("lch(0.02% 0.39 285.25)");
  });

  it("Gives a gray with float noise in its Lab axes no hue", () => {
    extend([xyzPlugin]);
    const gray = colord({ x: 48.211, y: 50, z: 41.2605 });
    expect(gray.toLch()).toEqual({ l: 76.07, c: 0, h: 0, a: 1 });
  });

  it("Keeps the hue of a color with only one Lab axis near 0", () => {
    expect(colord("lch(50% 1 89.98)").toLch().h).toBe(89.98);
  });

  it("Parses CIE LCH color object", () => {
    // https://www.w3.org/TR/css-color-4/#specifying-lab-lch
    expect(colord({ l: 0, c: 0, h: 0, a: 0 }).toHex()).toBe("#00000000");
    expect(colord({ l: 100, c: 0, h: 0 }).toHex()).toBe("#ffffff");
    expect(colord({ l: 29.2345, c: 44.2, h: 27 }).toHex()).toBe("#7d2329");
    expect(colord({ l: 52.2345, c: 72.2, h: 56.2 }).toHex()).toBe("#c65d06");
    expect(colord({ l: 60.2345, c: 59.2, h: 95.2 }).toHex()).toBe("#9d9318");
    expect(colord({ l: 62.2345, c: 59.2, h: 126.2 }).toHex()).toBe("#68a639");
    expect(colord({ l: 67.5345, c: 42.5, h: 258.2, a: 0.5 }).toHex()).toBe("#62acef80");
  });

  it("Parses CIE LCH color string", () => {
    // https://cielab.xyz/colorconv/
    // https://www.w3.org/TR/css-color-4/
    expect(colord("lch(0% 0 0 / 0)").toHex()).toBe("#00000000");
    expect(colord("lch(100% 0 0)").toHex()).toBe("#ffffff");
    expect(colord("lch(52.2345% 72.2 56.2 / 1)").toHex()).toBe("#c65d06");
    expect(colord("lch(37% 105 305)").toHex()).toBe("#6a27e7");
    expect(colord("lch(56.2% 83.6 357.4 / 93%)").toHex()).toBe("#fe1091ed");
    expect(colord("lch(5.62e1% 8.36e1 3.574E2 / 9.3e1%)").toHex()).toBe("#fe1091ed");
    // Lightness may be a plain number and chroma a percentage (100% = 150)
    expect(colord("lch(52.2345 72.2 56.2)").toHex()).toBe("#c65d06");
    expect(colord("lch(37% 70% 305)").toHex()).toBe("#6a27e7");
    expect(colord("lch(56.2 55.7333% 357.4 / 0.93)").toHex()).toBe("#fe1091ed");
  });

  it("Converts a color to CIE LCH object", () => {
    // https://cielab.xyz/colorconv/
    expect(colord("#00000000").toLch()).toMatchObject({ l: 0, c: 0, h: 0, a: 0 });
    expect(colord("#ffffff").toLch()).toMatchObject({ l: 100, c: 0, h: 0, a: 1 });
    expect(colord("#7d2329").toLch()).toMatchObject({ l: 29.16, c: 44.14, h: 26.48, a: 1 });
    expect(colord("#c65d06").toLch()).toMatchObject({ l: 52.31, c: 72.21, h: 56.33, a: 1 });
    expect(colord("#9d9318").toLch()).toMatchObject({ l: 60.31, c: 59.2, h: 95.46, a: 1 });
    expect(colord("#68a639").toLch()).toMatchObject({ l: 62.22, c: 59.15, h: 126.15, a: 1 });
    expect(colord("#62acef80").toLch()).toMatchObject({ l: 67.67, c: 42.18, h: 257.79, a: 0.5 });
  });

  it("Keeps the LCH hue within [0, 360)", () => {
    // The Lab-derived hue can round up to exactly 360; it must wrap to 0.
    expect(colord({ r: 48, g: 7, b: 24 }).toLch().h).toBe(0);
    expect(colord({ r: 48, g: 7, b: 24 }).toLchString()).toBe("lch(7.82% 22.2 0)");
    expect(colord({ l: 50, c: 50, h: 360 }).toLch()).toMatchObject({ h: 0 });
    expect(colord("lch(50% 50 360)").toLchString()).toBe("lch(50% 50 0)");
  });

  it("Clamps a negative chroma to 0", () => {
    // https://www.w3.org/TR/css-color-4/#specifying-lab-lch
    // A negative chroma must not flip the hue by 180deg
    expect(colord("lch(50% -20 30)").toHex()).toBe("#777777");
    expect(colord("lch(50% -10% 30)").toHex()).toBe("#777777");
    expect(colord({ l: 50, c: -20, h: 30 }).toHex()).toBe("#777777");
    expect(colord({ l: 50, c: -20, h: 30 }).toHex()).toBe(colord("lch(50% 0 30)").toHex());
  });

  it("Gives a gray with no chroma the hue 0 in HSL, HSV and HWB", () => {
    expect(colord("lch(50% 0 0)").hue()).toBe(0);
    expect(colord("lch(50% 0 0)").toHslString()).toBe("hsl(0, 0%, 47%)");
    expect(colord("lch(30% 0 120)").toHsv()).toEqual({ h: 0, s: 0, v: 28, a: 1 });
    expect(colord("lch(50% 0 0)").toHwb()).toEqual({ h: 0, w: 47, b: 53, a: 1 });
    expect(colord("lab(50 0 0)").toHslString()).toBe("hsl(0, 0%, 47%)");
    expect(colord("lch(50% 0 0)").saturate(0.5).toHex()).toBe("#b23b3b");
  });

  it("Converts a color to CIE LCH string (CSS functional notation)", () => {
    // https://cielab.xyz/colorconv/
    expect(colord("#00000080").toLchString()).toBe("lch(0% 0 0 / 0.5)");
    expect(colord("#ffffff").toLchString()).toBe("lch(100% 0 0)");
    expect(colord("#c65d06ed").toLchString()).toBe("lch(52.31% 72.21 56.33 / 0.93)");
    expect(colord("#aabbcc").toLchString()).toBe("lch(74.97% 11.22 252.37)");
  });

  it("Supports all valid CSS angle units", () => {
    // https://developer.mozilla.org/en-US/docs/Web/CSS/angle
    expect(colord("lch(50% 50 90deg)").toLch().h).toBe(90);
    expect(colord("lch(50% 50 100grad)").toLch().h).toBe(90);
    expect(colord("lch(50% 50 0.25turn)").toLch().h).toBe(90);
    expect(colord("lch(50% 50 1.5708rad)").toLch().h).toBe(90);
  });

  it.each(["90DEG", "100GRAD", ".25TURN", "1.5708RAD", "90dEg", "100gRaD", ".25tUrN", "1.5708rAd"])(
    "Parses case-insensitive LCH angle unit %s",
    (hue) => {
      expect(colord(`lch(50% 50 ${hue})`).toLch().h).toBe(90);
    }
  );

  it("Supported by `getFormat`", () => {
    expect(getFormat("lch(50% 50 180deg)")).toBe("lch");
    expect(getFormat("lch(50 50 180)")).toBe("lch");
    expect(getFormat({ l: 50, c: 50, h: 180 })).toBe("lch");
  });
});

describe("minify", () => {
  extend([minifyPlugin, namesPlugin]);

  it("Minifies a color", () => {
    expect(colord("#000000").minify()).toBe("#000");
    expect(colord("black").minify()).toBe("#000");
    expect(colord("#112233").minify()).toBe("#123");
    expect(colord("darkgray").minify()).toBe("#a9a9a9");
    expect(colord("rgba(204,204,204,0.55)").minify()).toBe("hsla(0,0%,80%,.55)");
    expect(colord("rgba(204,204,204,0.55)").minify({ hsl: false })).toBe("rgba(204,204,204,.55)");
  });

  it("Skips HSL when it would round to a different color", () => {
    // https://github.com/cssnano/cssnano/issues/1515
    expect(colord("rgb(143 101 98 / 43%)").minify()).toBe("rgba(143,101,98,.43)");
    // https://github.com/omgovich/colord/issues/130
    expect(colord("rgb(14 14 14 / 50%)").minify()).toBe("rgba(14,14,14,.5)");
    expect(colord("rgba(221,221,221,0.5)").minify()).toBe("rgba(221,221,221,.5)");
    expect(colord("rgba(200,200,200,0.55)").minify()).toBe("rgba(200,200,200,.55)");
    // With HSL as the only notation left, a lossy color still falls back to rgb()
    expect(colord("rgb(143 101 98 / 43%)").minify({ hex: false, rgb: false })).toBe(
      "rgba(143,101,98,.43)"
    );
    expect(colord("rgb(204 204 204)").minify({ hex: false, rgb: false })).toBe("hsl(0,0%,80%)");
  });

  it("Never returns a color other than the one it was given", () => {
    for (let byte = 1; byte < 255; byte += 7) {
      const digits = byte.toString(16).padStart(2, "0");
      for (const rgb of ["#123456", "#3366cc", "#7f8081", "#000000", "#dddddd", "#8f6562"]) {
        for (const options of [{ alphaHex: true }, {}, { alphaHex: true, hsl: false }]) {
          const color = colord(`${rgb}${digits}`);
          expect(colord(color.minify(options)).toRgbString()).toBe(color.toRgbString());
        }
      }
    }
  });

  it("Supports alpha hexes", () => {
    expect(colord("hsla(0, 100%, 50%, .5)").minify()).toBe("rgba(255,0,0,.5)");
    expect(colord("hsla(0, 100%, 50%, .5)").minify({ alphaHex: true })).toBe("#ff000080");
    expect(colord("rgba(0, 0, 255, 0.4)").minify({ alphaHex: true })).toBe("#00f6");
    // A color read from a HEX keeps its own byte instead of drifting to a neighbour
    expect(colord("#cc88").minify({ alphaHex: true })).toBe("#cc88");
  });

  it("Performs lossless minification (handles alpha hex issues)", () => {
    expect(colord("rgba(0,0,0,.4)").minify({ alphaHex: true })).toBe("#0006");
    // 0x13 reads back as exactly `.075`, so the shorter form is the same color...
    expect(colord("rgba(0,0,0,.075)").minify({ alphaHex: true })).toBe("#00000013");
    // ...while no byte reads back as `.515`: 0x83 would come back as `.514`
    expect(colord("hsla(0,0%,50%,.515)").minify({ alphaHex: true })).toBe("hsla(0,0%,50%,.515)");
    expect(colord("#0000000d").minify({ alphaHex: true })).toBe("#0000000d");
    // With every other notation turned down or switched off, RGB is the answer:
    // it is the only one that can hold any color at all
    expect(colord("hsla(0,0%,50%,.515)").minify({ rgb: false, hsl: false })).toBe(
      "rgba(128,128,128,.515)"
    );
    // No alpha is ever traded for a byte that reads back as a different one
    for (let permille = 1; permille < 1000; permille++) {
      const alpha = permille / 1000;
      const minified = colord(`rgba(0,0,0,${alpha})`).minify({ alphaHex: true });
      expect(colord(minified).alpha()).toBe(alpha);
    }
    // The same for longer alphas, whose nearest byte may not read back as the printed alpha:
    // .0095 is byte 2, which reads back as .008, so the RGB form stays
    expect(colord("rgba(0,0,0,.0095)").minify({ alphaHex: true })).toBe("rgba(0,0,0,.01)");
    for (let x = 1; x < 10000; x++) {
      const color = colord(`rgba(0,0,0,${x / 10000})`);
      expect(colord(color.minify({ alphaHex: true })).alpha()).toBe(color.alpha());
    }
  });

  it("Supports names", () => {
    expect(colord("#f00").minify({ name: true })).toBe("red");
    expect(colord("#000080").minify({ name: true })).toBe("navy");
    expect(colord("rgb(255,0,0)").minify({ name: true })).toBe("red");
    expect(colord("hsl(0, 100%, 50%)").minify({ name: true })).toBe("red");
  });

  it("Supports `transparent` keyword", () => {
    expect(colord("rgba(0,0,0,0)").minify()).toBe("rgba(0,0,0,0)");
    expect(colord("rgba(0,0,0,0.0)").minify({ name: true })).toBe("rgba(0,0,0,0)");
    expect(colord("hsla(0,0%,0%,0)").minify({ transparent: true })).toBe("transparent");
    expect(colord("rgba(0,0,0,0)").minify({ transparent: true })).toBe("transparent");
    expect(colord("rgba(0,0,0,0)").minify({ transparent: true, alphaHex: true })).toBe("#0000");
  });
});

describe("mix", () => {
  extend([mixPlugin]);

  it("Mixes two colors", () => {
    expect(colord("#000000").mix("#ffffff").toHex()).toBe("#777777");
    expect(colord("#000000").mix(colord("#ffffff")).toHex()).toBe("#777777");
    expect(colord("#dc143c").mix("#000000").toHex()).toBe("#6a1b21");
    expect(colord("#800080").mix("#dda0dd").toHex()).toBe("#af5cae");
    expect(colord("#228b22").mix("#87cefa").toHex()).toBe("#60ac8f");
    expect(colord("#cd853f").mix("#eee8aa", 0.6).toHex()).toBe("#e3c07e");
    expect(colord("#483d8b").mix("#00bfff", 0.35).toHex()).toBe("#4969b2");
  });

  it("Returns the same color if ratio is 0 or 1", () => {
    expect(colord("#cd853f").mix("#ffffff", 0).toHex()).toBe("#cd853f");
    expect(colord("#ffffff").mix("#cd853f", 1).toHex()).toBe("#cd853f");
  });

  it("Return the color if both values are equal", () => {
    expect(colord("#ffffff").mix("#ffffff").toHex()).toBe("#ffffff");
    expect(colord("#000000").mix("#000000").toHex()).toBe("#000000");
  });

  it("Preserves white when a mixture is subsequently darkened", () => {
    expect(colord("#ffffff").mix("#0000ff", 0).darken(0.5).toHex()).toBe("#808080");
    expect(colord("#0000ff").mix("#ffffff", 1).darken(0.5).toHex()).toBe("#808080");
    expect(colord("#ffffff").mix("#ffffff").darken(0.5).toHex()).toBe("#808080");
    expect(colord("#ffffff").mix("#ffffff", 0.25).toHsl().s).toBe(0);
    expect(colord("#ffffff").mix("#ffffff", 0.75).toHsl().s).toBe(0);
  });

  it("Mixes two grays into a gray with no hue", () => {
    expect(colord("#000000").mix("#ffffff").hue()).toBe(0);
    expect(colord("#000000").mix("#ffffff").toHslString()).toBe("hsl(0, 0%, 47%)");
    expect(colord("#333333").mix("#cccccc", 0.3).toHsl()).toEqual({ h: 0, s: 0, l: 36, a: 1 });
    expect(colord("#000000").mix("#070707").toHex()).toBe("#040404");
    expect(
      colord("#010101")
        .shades()
        .map((c) => c.toHex())
    ).toEqual(["#010101", "#010101", "#010101", "#000000", "#000000"]);
  });

  it("Interpolates alpha without changing identical RGB channels", () => {
    expect(colord("#ffffff").mix("#ffffff00").rgba).toEqual({ r: 255, g: 255, b: 255, a: 0.5 });
    expect(colord("#ff0000").mix("#ff000000", 0.25).rgba).toEqual({ r: 255, g: 0, b: 0, a: 0.75 });
  });

  const check = (colors: Colord[], expected: string[]) => {
    const hexes = colors.map((value) => value.toHex());
    return expect(hexes).toEqual(expected);
  };

  it("Generates a tints palette", () => {
    check(colord("#ff0000").tints(2), ["#ff0000", "#ffffff"]);
    check(colord("#ff0000").tints(3), ["#ff0000", "#ff9f80", "#ffffff"]);
    check(colord("#ff0000").tints(), ["#ff0000", "#ff6945", "#ff9f80", "#ffd0be", "#ffffff"]);
    expect(colord("#aabbcc").tints(499)).toHaveLength(499);
  });

  it("Preserves the exact palette endpoint without changing interior steps", () => {
    expect(colord("#0000ff").tints(50)[49].darken(0.5).toHex()).toBe("#808080");
    // 5 / 6 of 255 is exactly 212.5, which rounds up
    expect(colord("#0000ff").tints(7, "rgb")[5].toHex()).toBe("#d5d5ff");
  });

  it("Preserves unrounded channels and alpha at mixing and palette endpoints", () => {
    const source = colord({ r: 20.25, g: 40.5, b: 60.75, a: 0.123456 });
    const target = colord({ r: 80.75, g: 100.5, b: 120.25, a: 0.654321 });

    expect(source.mix(target, 0).rgba).toEqual(source.rgba);
    expect(source.mix(target, 1, "rgb").rgba).toEqual(target.rgba);
    expect(source.tints(1)[0].rgba).toEqual(source.rgba);
  });

  it("Mixes unrounded channels and alpha, so a color mixed with itself is unchanged", () => {
    const source = colord({ r: 20.25, g: 40.5, b: 60.75, a: 0.123456 });

    expect(source.mix(source).rgba).toEqual(source.rgba);
    expect(source.mix(source, 0.25, "rgb").rgba).toEqual(source.rgba);
  });

  it("Mixes two different colors without rounding their channels or alpha first", () => {
    const source = colord({ r: 20.25, g: 40.5, b: 60.75 });
    const target = colord({ r: 80.75, g: 100.5, b: 120.25 });

    expect(source.mix(target, 0.5, "rgb").rgba).toEqual({ r: 50.5, g: 70.5, b: 90.5, a: 1 });
    // The mixed alpha is (128 / 255 + 1) / 2, which is the byte c0
    expect(colord("#ff000080").mix("#0000ff", 0.5, "rgb").toHex()).toBe("#5500aac0");
    expect(colord("#3366cc80").mix("#ffffff").toHex()).toBe("#c3c9efc0");
  });

  it("Starts every palette with the original color, also a palette of one", () => {
    // The step of a palette of one color is 1 / 0, and 0 * Infinity made its mixture NaN
    check(colord("#ff0000").tints(1), ["#ff0000"]);
    check(colord("#ff0000").shades(1), ["#ff0000"]);
    check(colord("#ff0000").tones(1), ["#ff0000"]);
    check(colord("#3366cc80").tints(1, "rgb"), ["#3366cc80"]);
    expect(colord("#ff0000").tints(0)).toEqual([]);

    const ends = { tints: "#ffffff", shades: "#000000", tones: "#808080" } as const;
    for (const name of ["tints", "shades", "tones"] as const) {
      for (let count = 1; count <= 60; count++) {
        const palette = colord("#3366cc")[name](count);
        expect(palette).toHaveLength(count);
        expect(palette[0].toHex()).toBe("#3366cc");
        if (count > 1) expect(palette[count - 1].toHex()).toBe(ends[name]);
      }
    }
  });

  it("Generates a shades palette", () => {
    check(colord("#ff0000").shades(2), ["#ff0000", "#000000"]);
    check(colord("#ff0000").shades(3), ["#ff0000", "#7a1b0b", "#000000"]);
    check(colord("#ff0000").shades(), ["#ff0000", "#ba1908", "#7a1b0b", "#3f1508", "#000000"]);
    expect(colord("#aabbcc").shades(333)).toHaveLength(333);
  });

  it("Generates a tones palette", () => {
    check(colord("#ff0000").tones(2), ["#ff0000", "#808080"]);
    check(colord("#ff0000").tones(3), ["#ff0000", "#c86147", "#808080"]);
    check(colord("#ff0000").tones(), ["#ff0000", "#e54729", "#c86147", "#a87363", "#808080"]);
    expect(colord("#aabbcc").tones(987)).toHaveLength(987);
  });

  it("Mixes two colors through RGB color space", () => {
    // https://github.com/omgovich/colord/issues/106
    expect(colord("#ff0000").mix("#ffffff", 0.25, "rgb").toHex()).toBe("#ff4040");
    expect(colord("#ff0000").mix("#ffffff", 0.5, "rgb").toHex()).toBe("#ff8080");
    expect(colord("#ff0000").mix("#ffffff", 0.75, "rgb").toHex()).toBe("#ffbfbf");
    // https://github.com/omgovich/colord/issues/126
    // matches the alpha compositing of a `rgba(0, 125, 64, 0.14)` layer over `#f0f3f1`
    expect(colord("#f0f3f1").mix("#007d40", 0.14, "rgb").toHex()).toBe("#cee2d8");
  });

  it("Rounds a channel that is exactly half up when mixing through RGB color space", () => {
    // 25 * 0.58 is exactly 14.5, which came out as 14.499999999999998 and rounded down
    const black = colord("#000000");
    expect(black.mix("#191919", 0.58, "rgb").toHex()).toBe("#0f0f0f");
    expect(black.mix("#191919", 0.58, "rgb").toRgb()).toEqual({ r: 15, g: 15, b: 15, a: 1 });

    // Every pair of channels and every ratio of whole percents that gives an exact half,
    // against integer arithmetic (a mixture of from and to at percent / 100 is a hundredths count)
    const wrong: string[] = [];
    let halves = 0;
    for (let from = 0; from <= 255; from++) {
      for (let to = 0; to <= 255; to++) {
        for (let percent = 1; percent <= 99; percent++) {
          const hundredths = from * (100 - percent) + to * percent;
          if (hundredths % 100 !== 50) continue;
          halves++;
          const got = colord({ r: from, g: 0, b: 0 })
            .mix({ r: to, g: 0, b: 0 }, percent / 100, "rgb")
            .toRgb().r;
          const exact = (hundredths + 50) / 100;
          if (got !== exact)
            wrong.push(`${from} to ${to} at ${percent}% gave ${got}, not ${exact}`);
        }
      }
    }

    expect(halves).toBe(169592);
    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it("Interpolates alpha channel in RGB color space", () => {
    // A fully transparent color adds no color of its own
    expect(colord("rgba(0, 0, 0, 1)").mix("rgba(255, 255, 255, 0)", 0.5, "rgb").toRgbString()).toBe(
      "rgba(0, 0, 0, 0.5)"
    );
  });

  it("Mixes translucent colors with premultiplied alpha, like CSS color-mix()", () => {
    // https://github.com/omgovich/colord/issues/223
    const clear = colord("rgba(255, 0, 0, 0)");
    expect(clear.mix("rgb(0, 0, 255)", 0.5, "rgb").toRgb()).toEqual({ r: 0, g: 0, b: 255, a: 0.5 });
    expect(clear.mix("rgb(0, 0, 255)", 0.5).toRgb()).toEqual({ r: 0, g: 0, b: 255, a: 0.5 });

    // The example of https://www.w3.org/TR/css-color-4/#interpolation-alpha
    const from = colord("rgb(24% 12% 98% / 0.4)");
    expect(from.mix("rgb(62% 26% 64% / 0.6)", 0.5, "rgb").toRgb()).toEqual({
      r: 119,
      g: 52,
      b: 198,
      a: 0.5,
    });

    // color-mix(in srgb, rgb(100% 0% 0% / 0.7) 25%, rgb(0% 100% 0% / 0.2)) from CSS Color 5
    // is color(srgb 0.53846 0.46154 0 / 0.325)
    const { rgba } = colord("rgb(100% 0% 0% / 0.7)").mix("rgb(0% 100% 0% / 0.2)", 0.75, "rgb");
    expect(rgba.r / 255).toBeCloseTo(0.53846, 5);
    expect(rgba.g / 255).toBeCloseTo(0.46154, 5);
    expect(rgba.b).toBe(0);
    expect(rgba.a).toBeCloseTo(0.325, 9);

    // color-mix(in lab, ...) of the same colors is lab(69.7644 6.93798 75.0206 / 0.325) in Chrome
    expect(colord("rgb(100% 0% 0% / 0.7)").mix("rgb(0% 100% 0% / 0.2)", 0.75).toRgb()).toEqual({
      r: 206,
      g: 164,
      b: 0,
      a: 0.325,
    });
  });

  it("Keeps the plain interpolation when the mixed alpha is 0 or less", () => {
    // CSS Color 4 and browsers give transparent black here, colord keeps the color it gave before
    expect(colord("#ff000000").mix("#0000ff00", 0.5, "rgb").toRgb()).toEqual({
      r: 128,
      g: 0,
      b: 128,
      a: 0,
    });
    // A ratio past 1 takes the mixed alpha below 0 and keeps extrapolating as before
    expect(colord("#ff0000").mix("#0000ff00", 2, "rgb").toRgbString()).toBe("rgba(0, 0, 255, 0)");
  });

  it("Mixes through LAB when the space is set explicitly", () => {
    expect(colord("#000000").mix("#ffffff", 0.5, "lab").toHex()).toBe("#777777");
  });

  it("Generates palettes through RGB color space", () => {
    check(colord("#ff0000").tints(3, "rgb"), ["#ff0000", "#ff8080", "#ffffff"]);
    check(colord("#ff0000").shades(3, "rgb"), ["#ff0000", "#800000", "#000000"]);
    check(colord("#ff0000").tones(3, "rgb"), ["#ff0000", "#c04040", "#808080"]);
  });
});

describe("names", () => {
  extend([namesPlugin]);

  it("Parses valid CSS color names", () => {
    expect(colord("white").toHex()).toBe("#ffffff");
    expect(colord("red").toHex()).toBe("#ff0000");
    expect(colord("rebeccapurple").toHex()).toBe("#663399");
  });

  it("Ignores the case and extra whitespaces", () => {
    expect(colord("White ").toHex()).toBe("#ffffff");
    expect(colord(" YELLOW").toHex()).toBe("#ffff00");
    expect(colord("  REbeccapurpLE ").toHex()).toBe("#663399");
  });

  it("Converts a color to CSS name", () => {
    expect(colord("#F00").toName()).toBe("red");
    expect(colord("#663399").toName()).toBe("rebeccapurple");
  });

  it("Gets the closest CSS color keyword", () => {
    expect(colord("#AAA").toName({ closest: true })).toBe("darkgray");
    expect(colord("#fd0202").toName({ closest: true })).toBe("red");
    expect(colord("#00008d").toName({ closest: true })).toBe("darkblue");
    expect(colord("#fe0000").toName({ closest: true })).toBe("red");
    expect(colord("#FFF").toName({ closest: true })).toBe("white");
  });

  it("Parses the CSS color keywords only once for closest lookups", () => {
    colord("#fd0202").toName({ closest: true });

    const toRgb = jest.spyOn(Colord.prototype, "toRgb");
    expect(colord("#00008d").toName({ closest: true })).toBe("darkblue");
    // The one call reads the color being looked up, not the keywords
    expect(toRgb).toHaveBeenCalledTimes(1);
    toRgb.mockRestore();
  });

  it("Does not crash when name is not found", () => {
    expect(colord("#123456").toName()).toBe(undefined);
    expect(colord("myownpurple").toHex()).toBe("#000000");
  });

  it("Does not take the names of inherited object members for colors", () => {
    expect(colord("constructor").isValid()).toBe(false);
    expect(colord("__proto__").isValid()).toBe(false);
    expect(colord("Constructor").isValid()).toBe(false);
    expect(getFormat("constructor")).toBeUndefined();
  });

  it("Processes 'transparent' color properly", () => {
    expect(colord("transparent").alpha()).toBe(0);
    expect(colord("transparent").toHex()).toBe("#00000000");
    expect(colord("rgba(0, 0, 0, 0)").toName()).toBe("transparent");
    expect(colord("rgba(255, 255, 255, 0)").toName()).toBeUndefined();
  });

  it("Names a color whose alpha byte is ff, like its HEX", () => {
    expect(colord("rgba(255, 0, 0, 0.999)").toName()).toBe("red");
    expect(colord("rgba(255, 0, 0, 0.998)").toName()).toBeUndefined();
  });

  it("Works properly in pair with the built-in validation", () => {
    expect(colord("transparent").isValid()).toBe(true);
    expect(colord("red").isValid()).toBe(true);
    expect(colord("yellow").isValid()).toBe(true);
    expect(colord("sunyellow").isValid()).toBe(false);
  });

  it("Supported by `getFormat`", () => {
    expect(getFormat("transparent")).toBe("name");
    expect(getFormat("yellow")).toBe("name");
  });
});

describe("xyz", () => {
  extend([xyzPlugin]);

  it("Parses XYZ color object", () => {
    // https://www.nixsensor.com/free-color-converter/
    expect(colord({ x: 0, y: 0, z: 0 }).toHex()).toBe("#000000");
    expect(colord({ x: 50, y: 50, z: 50 }).toHex()).toBe("#beb9cf");
    expect(colord({ x: 96.42, y: 100, z: 82.52, a: 1 }).toHex()).toBe("#ffffff");
  });

  it("Converts a color to CIE XYZ object", () => {
    // https://www.easyrgb.com/en/convert.php
    // https://cielab.xyz/colorconv/
    expect(colord("#ffffff").toXyz()).toMatchObject({ x: 96.42, y: 100, z: 82.52, a: 1 });
    expect(colord("#5cbf54").toXyz()).toMatchObject({ x: 26, y: 40.27, z: 11.54, a: 1 });
    expect(colord("#00000000").toXyz()).toMatchObject({ x: 0, y: 0, z: 0, a: 0 });
  });

  it("Supported by `getFormat`", () => {
    expect(getFormat({ x: 50, y: 50, z: 50 })).toBe("xyz");
  });

});

describe("getFormat", () => {
  extend([cmykPlugin, labPlugin, lchPlugin, oklabPlugin, xyzPlugin]);

  it("Accepts every color type that `colord` accepts", () => {
    const lab: LabColor = { l: 50, a: 0, b: 0 };
    const xyz: XyzColor = { x: 50, y: 50, z: 50 };
    const colors: AnyColor[] = ["#000", { r: 0, g: 0, b: 0 }, { c: 0, m: 0, y: 0, k: 0 }];

    expect(getFormat(lab)).toBe("lab");
    expect(getFormat(xyz)).toBe("xyz");
    expect(getFormat(colord("#000").toLch())).toBe("lch");
    expect(getFormat(colord("#000").toOklab())).toBe("oklab");
    expect(colors.map((color) => getFormat(color))).toEqual(["hex", "rgb", "cmyk"]);
  });
});

describe("alpha channel", () => {
  extend([
    cmykPlugin,
    hwbPlugin,
    labPlugin,
    lchPlugin,
    minifyPlugin,
    oklabPlugin,
    oklchPlugin,
    xyzPlugin,
  ]);

  it("Rejects a channel or an alpha that is not numeric, in every color model", () => {
    const color = colord("#3366cc80");
    const objects = [
      color.toRgb(),
      color.toHsl(),
      color.toHsv(),
      color.toHwb(),
      color.toCmyk(),
      color.toLab(),
      color.toLch(),
      color.toOklab(),
      color.toOklch(),
      color.toXyz(),
    ];

    for (const object of objects) {
      expect(colord(object).isValid()).toBe(true);

      for (const key of Object.keys(object).filter((key) => key !== "ok")) {
        for (const value of ["abc", " ", null]) {
          expect(colord({ ...object, [key]: value } as never).isValid()).toBe(false);
        }
      }
    }
  });

  it("Survives every plugin conversion, for every HEX alpha byte", () => {
    for (let byte = 0; byte < 256; byte++) {
      const hex8 = `#3366cc${byte.toString(16).padStart(2, "0")}`;
      const color = colord(hex8);
      const alpha = color.alpha();

      // The models below round their channels, so only the alpha is expected to
      // come back untouched — but it has to, and it has to still mean its byte
      const notations: AnyColor[] = [
        color.toHwb(),
        color.toHwbString(),
        color.toLab(),
        color.toLch(),
        color.toLchString(),
        color.toXyz(),
        color.toCmyk(),
        color.toCmykString(),
        color.toOklab(),
        color.toOklabString(),
        color.toOklch(),
        color.toOklchString(),
      ];

      expect(color.toHwb().a).toBe(alpha);
      expect(color.toLab().alpha).toBe(alpha);
      expect(color.toLch().a).toBe(alpha);
      expect(color.toXyz().a).toBe(alpha);
      expect(color.toCmyk().a).toBe(alpha);
      expect(color.toOklab().alpha).toBe(alpha);
      expect(color.toOklch().a).toBe(alpha);

      for (const notation of notations) {
        expect(colord(notation).alpha()).toBe(alpha);
        expect(Math.round(colord(notation).alpha() * 255)).toBe(byte);
      }
    }
  });

  it("Never emits an alpha value longer than 3 digits, in any plugin", () => {
    extend([harmoniesPlugin, mixPlugin]);

    const uglyAlphas = [1 / 255, 128 / 255, 254 / 255, 1 / 3, 0.1 + 0.2, 0.123456789];
    const inputs: AnyColor[] = [];
    for (const alpha of uglyAlphas) inputs.push({ r: 51, g: 102, b: 204, a: alpha });
    for (let byte = 0; byte < 256; byte += 7) {
      inputs.push(`#3366cc${byte.toString(16).padStart(2, "0")}`);
    }

    for (const input of inputs) {
      const source = colord(input);
      // Whatever a plugin hands back is a color too, and has to obey the same rule
      for (const color of [
        source,
        source.mix("#fff", 1 / 3),
        source.tints(3)[1],
        ...source.harmonies("triadic"),
      ]) {
        for (const value of [
          color.alpha(),
          color.toHwb().a,
          color.toLab().alpha,
          color.toLch().a,
          color.toXyz().a,
          color.toCmyk().a,
          color.toOklab().alpha,
          color.toOklch().a,
        ]) {
          expect(round(value, 3)).toBe(value);
        }

        for (const string of [
          color.toHwbString(),
          color.toLchString(),
          color.toCmykString(),
          color.minify({ alphaHex: true }),
        ]) {
          expect(string).not.toMatch(/\.\d{4}/);
        }

        // OKLab channels are longer by design, so only the alpha after the slash is checked
        for (const string of [color.toOklabString(), color.toOklchString()]) {
          expect(string).not.toMatch(/\/ \d*\.\d{4}/);
        }
      }
    }
  });
});

describe("oklab", () => {
  extend([oklabPlugin]);

  it("Parses OKLab color object", () => {
    // Reference values are cross-checked against culori
    // https://culorijs.org/color-spaces/#oklab
    expect(colord({ l: 1, a: 0, b: 0, ok: true }).toHex()).toBe("#ffffff");
    expect(colord({ l: 0, a: 0, b: 0, ok: true }).toHex()).toBe("#000000");
    expect(colord({ l: 0.628, a: 0.2249, b: 0.1258, ok: true }).toHex()).toBe("#ff0000");
    expect(colord({ l: 0.8664, a: -0.2339, b: 0.1795, ok: true }).toHex()).toBe("#00ff00");
    expect(colord({ l: 0.7844, a: -0.0114, b: -0.0285, ok: true }).toHex()).toBe("#aabbcc");
    expect(colord({ l: 0.2684, a: 0.0162, b: 0.0347, alpha: 0.5, ok: true }).toHex()).toBe(
      "#33221180"
    );
  });

  it("Treats objects without the `ok` marker as CIE LAB", () => {
    expect(getFormat({ l: 0.628, a: 0.2249, b: 0.1258 })).toBe("lab");
    // Only the exact `ok: true` marker means OKLab
    expect(getFormat({ l: 50, a: 10, b: 10, ok: 1 })).toBe("lab");
    expect(getFormat({ l: 50, a: 10, b: 10, ok: "true" })).toBe("lab");
    expect(getFormat({ l: 50, a: 10, b: 10, ok: false })).toBe("lab");
  });

  it("Parses marked objects regardless of plugin registration order", () => {
    // The lab plugin is registered before oklab in this suite;
    // its parser must not swallow objects carrying the `ok` marker
    expect(getFormat({ l: 0.628, a: 0.2249, b: 0.1258, ok: true })).toBe("oklab");
    expect(colord({ l: 0.628, a: 0.2249, b: 0.1258, ok: true }).toHex()).toBe("#ff0000");
  });

  it("Parses OKLab color string", () => {
    // https://www.w3.org/TR/css-color-4/#specifying-oklab-oklch
    expect(colord("oklab(1 0 0)").toHex()).toBe("#ffffff");
    expect(colord("oklab(0.628 0.2249 0.1258)").toHex()).toBe("#ff0000");
    expect(colord("oklab(0.8664 -0.2339 0.1795)").toHex()).toBe("#00ff00");
    // Percentage form: 100% = 1 for lightness, 100% = 0.4 for the axes
    expect(colord("oklab(62.8% 56.225% 31.45%)").toHex()).toBe("#ff0000");
    expect(colord("oklab(0.2684 0.0162 0.0347 / 0.5)").toHex()).toBe("#33221180");
    expect(colord("oklab(0.2684 0.0162 0.0347 / 50%)").toHex()).toBe("#33221180");
    expect(colord("oklab(2.684e-1 1.62e-2 3.47E-2 / 5e1%)").toHex()).toBe("#33221180");
  });

  it("Matches the web-platform-tests conformance values", () => {
    // The reference pairs browsers are tested against
    // https://github.com/web-platform-tests/wpt/tree/master/css/css-color (oklab-001, 004, 005)
    expect(colord("oklab(51.975% -0.1403 0.10768)").toHex()).toBe("#008000");
    expect(colord("oklab(50% 0.05 0)").toHex()).toBe("#7c5762"); // rgb(48.477% 34.29% 38.412%)
    expect(colord("oklab(70% -0.1 0)").toHex()).toBe("#4bb3a1"); // rgb(29.264% 70.096% 63.017%)
    expect(colord("#008000").toOklab()).toMatchObject({ l: 0.5198, a: -0.1403, b: 0.10768 });
  });

  it("Converts a color to OKLab object", () => {
    expect(colord("#ffffff").toOklab()).toMatchObject({ l: 1, a: 0, b: 0, alpha: 1, ok: true });
    expect(colord("#000000").toOklab()).toMatchObject({ l: 0, a: 0, b: 0, alpha: 1 });
    expect(colord("#ff0000").toOklab()).toMatchObject({ l: 0.628, a: 0.22486, b: 0.12585 });
    expect(colord("#00ff00").toOklab()).toMatchObject({ l: 0.8664, a: -0.23389, b: 0.1795 });
    expect(colord("#0000ff").toOklab()).toMatchObject({ l: 0.452, a: -0.03246, b: -0.31153 });
    expect(colord("#aabbcc").toOklab()).toMatchObject({ l: 0.7844, a: -0.01138, b: -0.02848 });
    expect(colord("#33221180").toOklab()).toMatchObject({
      l: 0.2684,
      a: 0.01624,
      b: 0.03473,
      alpha: 0.5,
    });
  });

  it("Converts a color to OKLab string (CSS functional notation)", () => {
    expect(colord("#ffffff").toOklabString()).toBe("oklab(1 0 0)");
    expect(colord("#ff0000").toOklabString()).toBe("oklab(0.628 0.22486 0.12585)");
    expect(colord("#33221180").toOklabString()).toBe("oklab(0.2684 0.01624 0.03473 / 0.5)");
  });

  it("Round-trips through the object form with the CIE plugins loaded", () => {
    expect(colord(colord("#d53987").toOklab()).toHex()).toBe("#d53987");
    // These colors did not survive a round-trip with 4 decimal places for the a/b axes
    expect(colord(colord("#00c3be").toOklab()).toHex()).toBe("#00c3be");
    expect(colord(colord("#00a6d2").toOklab()).toHex()).toBe("#00a6d2");
    expect(colord(colord("#00c3be").toOklabString()).toHex()).toBe("#00c3be");
  });

  it("Clamps invalid channel values", () => {
    expect(colord({ l: 1.5, a: 0, b: 0, ok: true }).toHex()).toBe("#ffffff");
    expect(colord({ l: -1, a: 0, b: 0, ok: true }).toHex()).toBe("#000000");
    expect(colord({ l: 1, a: 0, b: 0, alpha: 2, ok: true }).toHex()).toBe("#ffffff");
  });

  it("Ignores invalid input", () => {
    expect(colord("oklab(1 0)").isValid()).toBe(false);
    expect(colord("oklab(1 0 0 0)").isValid()).toBe(false);
    // @ts-ignore
    expect(colord({ l: 0.5, a: 0.1, ok: true }).isValid()).toBe(false);
  });

  it("Supported by `getFormat`", () => {
    expect(getFormat("oklab(0.628 0.2249 0.1258)")).toBe("oklab");
    expect(getFormat({ l: 0.628, a: 0.2249, b: 0.1258, ok: true })).toBe("oklab");
  });
});

describe("oklch", () => {
  extend([oklchPlugin]);

  it("Rounds a hue just below a half down", () => {
    // The hue of #f569a0 is 358.1449999998, see the same test of lch
    expect(colord("#f569a0").toOklch().h).toBe(358.14);
  });

  it("Takes the chroma and hue from the unrounded OKLab axes", () => {
    // Reference values from the CSS Color 4 sample code: #00006c has the chroma 0.166405105,
    // #100f0f the hue 17.320472 and #0e0e0d the hue 106.625495
    expect(colord("#00006c").toOklch().c).toBe(0.16641);
    expect(colord("#100f0f").toOklch().h).toBe(17.32);
    expect(colord("#0e0e0d").toOklchString()).toBe("oklch(0.1633 0.00206 106.63)");
  });

  it("Parses OKLCH color object", () => {
    // Reference values are cross-checked against culori
    // https://culorijs.org/color-spaces/#oklch
    expect(colord({ l: 1, c: 0, h: 0, ok: true }).toHex()).toBe("#ffffff");
    expect(colord({ l: 0, c: 0, h: 0, ok: true }).toHex()).toBe("#000000");
    expect(colord({ l: 0.628, c: 0.2577, h: 29.23, ok: true }).toHex()).toBe("#ff0000");
    expect(colord({ l: 0.5, c: 0.2, h: 240, ok: true }).toHex()).toBe("#0069c7");
    expect(colord({ l: 0.2684, c: 0.0383, h: 64.93, a: 0.5, ok: true }).toHex()).toBe("#33221180");
  });

  it("Treats objects without the `ok` marker as CIE LCH", () => {
    expect(getFormat({ l: 0.5, c: 0.1, h: 20 })).toBe("lch");
    // Only the exact `ok: true` marker means OKLCH
    expect(getFormat({ l: 50, c: 10, h: 20, ok: 1 })).toBe("lch");
    expect(getFormat({ l: 50, c: 10, h: 20, ok: "true" })).toBe("lch");
    expect(getFormat({ l: 50, c: 10, h: 20, ok: false })).toBe("lch");
  });

  it("Parses marked objects regardless of plugin registration order", () => {
    // The lch plugin is registered before oklch in this suite;
    // its parser must not swallow objects carrying the `ok` marker
    expect(getFormat({ l: 0.628, c: 0.2577, h: 29.23, ok: true })).toBe("oklch");
    expect(colord({ l: 0.628, c: 0.2577, h: 29.23, ok: true }).toHex()).toBe("#ff0000");
  });

  it("Parses OKLCH color string", () => {
    // https://www.w3.org/TR/css-color-4/#specifying-oklab-oklch
    expect(colord("oklch(1 0 0)").toHex()).toBe("#ffffff");
    expect(colord("oklch(0.628 0.2577 29.23)").toHex()).toBe("#ff0000");
    expect(colord("oklch(0.5 0.2 240)").toHex()).toBe("#0069c7");
    // Percentage form: 100% = 1 for lightness, 100% = 0.4 for chroma
    expect(colord("oklch(62.8% 64.425% 29.23)").toHex()).toBe("#ff0000");
    expect(colord("oklch(0.2684 0.0383 64.93 / 0.5)").toHex()).toBe("#33221180");
    expect(colord("oklch(0.2684 0.0383 64.93 / 50%)").toHex()).toBe("#33221180");
    expect(colord("oklch(6.28e-1 2.577e-1 2.923E1deg)").toHex()).toBe("#ff0000");
  });

  it("Matches the web-platform-tests conformance values", () => {
    // The reference pairs browsers are tested against
    // https://github.com/web-platform-tests/wpt/tree/master/css/css-color (oklch-001, 004, 005)
    expect(colord("oklch(51.975% 0.17686 142.495)").toHex()).toBe("#008000");
    expect(colord("oklch(50% 0.2 0)").toHex()).toBe("#b4065f"); // rgb(70.492% 2.351% 37.073%)
    expect(colord("oklch(50% 0.2 270)").toHex()).toBe("#3b51d3"); // rgb(23.056% 31.73% 82.628%)
  });

  it("Serializes the CSS Color 4 specification examples", () => {
    // https://www.w3.org/TR/css-color-4/#serializing-oklab-oklch
    expect(colord("oklch(56.43% 0.0900 123.40)").toOklchString()).toBe("oklch(0.5643 0.09 123.4)");
    expect(colord("oklch(53.85% 0.1725 320.67 / 70%)").toOklchString()).toBe(
      "oklch(0.5385 0.1725 320.67 / 0.7)"
    );
  });

  it("Supports all valid CSS angle units", () => {
    // https://developer.mozilla.org/en-US/docs/Web/CSS/angle
    const reference = colord("oklch(0.8 0.1 90)").toHex();
    expect(colord("oklch(0.8 0.1 90deg)").toHex()).toBe(reference);
    expect(colord("oklch(0.8 0.1 100grad)").toHex()).toBe(reference);
    expect(colord("oklch(0.8 0.1 0.25turn)").toHex()).toBe(reference);
    expect(colord("oklch(0.8 0.1 1.5708rad)").toHex()).toBe(reference);
  });

  it.each(["90DEG", "100GRAD", ".25TURN", "1.5708RAD", "90dEg", "100gRaD", ".25tUrN", "1.5708rAd"])(
    "Parses case-insensitive OKLCH angle unit %s",
    (hue) => {
      expect(colord(`oklch(0.8 0.1 ${hue})`).toHex()).toBe(colord("oklch(0.8 0.1 90)").toHex());
    }
  );

  it("Converts a color to OKLCH object", () => {
    expect(colord("#ffffff").toOklch()).toMatchObject({ l: 1, c: 0, h: 0, a: 1, ok: true });
    expect(colord("#000000").toOklch()).toMatchObject({ l: 0, c: 0, h: 0, a: 1 });
    // The CSS Color 4 specification says "sRGB blue is oklch(0.452 0.313 264.1)"
    // (rounded to their precision). https://www.w3.org/TR/css-color-4/#ok-lab
    expect(colord("#0000ff").toOklch()).toMatchObject({ l: 0.452, c: 0.31321, h: 264.05 });
    expect(colord("#808080").toOklch()).toMatchObject({ l: 0.5999, c: 0, h: 0 });
    expect(colord("#ff0000").toOklch()).toMatchObject({ l: 0.628, c: 0.25768, h: 29.23 });
    expect(colord("#00ffff").toOklch()).toMatchObject({ l: 0.9054, c: 0.15455, h: 194.77 });
    expect(colord("#d53987").toOklch()).toMatchObject({ l: 0.5999, c: 0.20291, h: 354.63 });
    expect(colord("#33221180").toOklch()).toMatchObject({
      l: 0.2684,
      c: 0.03834,
      h: 64.93,
      a: 0.5,
    });
  });

  it("Converts a color to OKLCH string (CSS functional notation)", () => {
    expect(colord("#ffffff").toOklchString()).toBe("oklch(1 0 0)");
    expect(colord("#808080").toOklchString()).toBe("oklch(0.5999 0 0)");
    expect(colord("#ff0000").toOklchString()).toBe("oklch(0.628 0.25768 29.23)");
    expect(colord("#33221180").toOklchString()).toBe("oklch(0.2684 0.03834 64.93 / 0.5)");
  });

  it("Keeps the hue within [0, 360)", () => {
    expect(colord({ l: 0.5, c: 0.2, h: 360, ok: true }).toOklch().h).toBe(0);
    expect(colord({ l: 0.5, c: 0.2, h: -120, ok: true }).toHex()).toBe(
      colord({ l: 0.5, c: 0.2, h: 240, ok: true }).toHex()
    );
  });

  it("Gives a gray with no chroma no HSL hue", () => {
    expect(colord("oklch(0.5 0 0)").hue()).toBe(0);
    expect(colord("oklch(0.7 0 200)").toHslString()).toBe("hsl(0, 0%, 62%)");
    expect(colord("oklab(0.5 0 0)").toHslString()).toBe("hsl(0, 0%, 39%)");
  });

  it("Clips out-of-sRGB-gamut colors the way browsers render them", () => {
    // oklch(0.8 0.29 145) is a Display-P3 green; each sRGB channel is clamped independently
    expect(colord("oklch(0.8 0.29 145)").toHex()).toBe("#00e900");
    expect(colord("oklch(0.8 0.29 145)").isValid()).toBe(true);
  });

  it("Round-trips through the object form with the CIE plugins loaded", () => {
    expect(colord(colord("#d53987").toOklch()).toHex()).toBe("#d53987");
    // These colors did not survive a round-trip with 4 decimal places for chroma
    expect(colord(colord("#00b8c1").toOklch()).toHex()).toBe("#00b8c1");
    expect(colord(colord("#00c5d5").toOklch()).toHex()).toBe("#00c5d5");
    expect(colord(colord("#00b8c1").toOklchString()).toHex()).toBe("#00b8c1");
  });

  it("Clamps invalid channel values", () => {
    expect(colord({ l: 1.5, c: 0, h: 0, ok: true }).toHex()).toBe("#ffffff");
    expect(colord({ l: 0.5, c: -0.1, h: 20, ok: true }).toHex()).toBe(
      colord({ l: 0.5, c: 0, h: 20, ok: true }).toHex()
    );
  });

  it("Ignores invalid input", () => {
    expect(colord("oklch(1 0)").isValid()).toBe(false);
    expect(colord("oklch(1 0 0 0)").isValid()).toBe(false);
    // @ts-ignore
    expect(colord({ l: 0.5, c: 0.1, ok: true }).isValid()).toBe(false);
  });

  it("Supported by `getFormat`", () => {
    expect(getFormat("oklch(0.628 0.2577 29.23)")).toBe("oklch");
    expect(getFormat({ l: 0.628, c: 0.2577, h: 29.23, ok: true })).toBe("oklch");
  });
});

describe("`none` in plugin color functions", () => {
  extend([cmykPlugin, hwbPlugin, labPlugin, lchPlugin, oklabPlugin, oklchPlugin]);

  // CSS Color 4 § 4.4: a missing component behaves as a zero value in its unit (0, 0% or 0deg)
  it.each([
    ["hwb(none 20% 30%)", "hwb(0 20% 30%)"],
    ["hwb(120 none none / none)", "hwb(120 0% 0% / 0)"],
    ["lab(none 20 30)", "lab(0 20 30)"],
    ["lab(50% none none)", "lab(50% 0 0)"],
    ["lab(50% 20 30 / none)", "lab(50% 20 30 / 0)"],
    ["lch(50% none 120)", "lch(50% 0 120)"],
    ["lch(none 30 none / none)", "lch(0 30 0 / 0)"],
    ["oklab(0.5 none none)", "oklab(0.5 0 0)"],
    ["oklab(none 0.1 -0.1 / none)", "oklab(0 0.1 -0.1 / 0)"],
    ["oklch(0.6 none 120)", "oklch(0.6 0 120)"],
    ["oklch(none 0.1 none / none)", "oklch(0 0.1 0 / 0)"],
    ["OKLCH(0.6 NONE None)", "oklch(0.6 0 0)"],
    ["device-cmyk(none 50% none 10%)", "device-cmyk(0 50% 0 10%)"],
    ["device-cmyk(10% none 30% none)", "device-cmyk(10% 0 30% 0)"],
    ["device-cmyk(0.1 0.2 0.3 0.4 / none)", "device-cmyk(0.1 0.2 0.3 0.4 / 0)"],
  ])("Reads %s as %s", (input, zero) => {
    expect(colord(input).isValid()).toBe(true);
    expect(colord(input).toRgb()).toEqual(colord(zero).toRgb());
  });

  // A missing component has no unit and no sign. Every slot is listed, because each one
  // repeats the same pattern and could lose its lookahead on its own
  it.each([
    "hwb(nonedeg 20% 30%)",
    "hwb(0 none% 30%)",
    "hwb(0 20% none%)",
    "hwb(0 20% 30% / none%)",
    "lab(none% 0 0)",
    "lab(50 none% 0)",
    "lab(50 0 none%)",
    "lab(50% 0 0 / none%)",
    "lch(none% 30 0)",
    "lch(50 none% 0)",
    "lch(50% 30 nonedeg)",
    "lch(50 30 0 / none%)",
    "oklab(none% 0 0)",
    "oklab(0.5 none% 0)",
    "oklab(0.5 0 none%)",
    "oklab(0.5 0 0 / none%)",
    "oklch(none% 0.1 0)",
    "oklch(0.5 none% 0)",
    "oklch(0.5 0.1 noneturn)",
    "oklch(0.5 0.1 0 / none%)",
    "device-cmyk(none% 0 0 0)",
    "device-cmyk(0 none% 0 0)",
    "device-cmyk(0 0 none% 0)",
    "device-cmyk(0 0 0 none%)",
    "device-cmyk(0 0 0 0 / none%)",
    "lch(+none 30 0)",
    "oklab(-none 0 0)",
  ])("Rejects %s", (input) => {
    expect(colord(input).isValid()).toBe(false);
  });
});

describe("Optional whitespace after `%` and before signs in plugin color functions", () => {
  extend([cmykPlugin, hwbPlugin, labPlugin, lchPlugin, oklabPlugin, oklchPlugin]);

  it.each([
    ["oklch(70%.1 150)", "oklch(70% 0.1 150)", "#6fb07d"],
    ["oklab(70%.1-.1)", "oklab(70% 0.1 -0.1)", "#bf81da"],
    ["lab(50%20 30)", "lab(50% 20 30)", colord("lab(50% 20 30)").toHex()],
    ["lab(50%-20+30)", "lab(50% -20 30)", colord("lab(50% -20 30)").toHex()],
    ["lch(50%30%120)", "lch(50% 30% 120)", colord("lch(50% 30% 120)").toHex()],
    ["lch(50%+30+120deg)", "lch(50% 30 120deg)", colord("lch(50% 30 120deg)").toHex()],
    ["hwb(120 20%30%)", "hwb(120 20% 30%)", colord("hwb(120 20% 30%)").toHex()],
    ["hwb(120deg+20%30%)", "hwb(120deg 20% 30%)", colord("hwb(120deg 20% 30%)").toHex()],
    [
      "device-cmyk(10%20%30%40%)",
      "device-cmyk(10% 20% 30% 40%)",
      colord("device-cmyk(10% 20% 30% 40%)").toHex(),
    ],
    [
      "device-cmyk(0.1+0.2+0.3+0.4)",
      "device-cmyk(0.1 0.2 0.3 0.4)",
      colord("device-cmyk(0.1 0.2 0.3 0.4)").toHex(),
    ],
  ])("Parses %s as %s", (compact, spaced, expectedHex) => {
    expect(colord(compact).isValid()).toBe(true);
    expect(colord(compact).toHex()).toBe(expectedHex);
    expect(colord(compact).toRgb()).toEqual(colord(spaced).toRgb());
  });

  it.each([
    "hwb(120deg-20% 30%)",
    "hwb(120deg20% 30%)",
    "hwb(none-20% 30%)",
    "oklab(none-0.1 0.1)",
    "lab(none-20 30)",
    "lch(none-30 120)",
    "oklch(none-0.1 150)",
    "device-cmyk(none-10% 20% 30%)",
    "lab(50.5 20)",
  ])("Rejects %s", (input) => {
    expect(colord(input).isValid()).toBe(false);
  });
});
