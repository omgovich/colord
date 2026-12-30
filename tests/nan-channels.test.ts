import { colord, extend } from "../src/";
import labPlugin from "../src/plugins/lab";
import lchPlugin from "../src/plugins/lch";
import oklabPlugin from "../src/plugins/oklab";
import oklchPlugin from "../src/plugins/oklch";

extend([labPlugin, lchPlugin, oklabPlugin, oklchPlugin]);

it("counts a NaN axis or chroma as 0 instead of turning the color black", () => {
  expect(colord({ l: 50, a: NaN, b: NaN }).toHex()).toBe(colord({ l: 50, a: 0, b: 0 }).toHex());
  expect(colord({ l: 50, c: NaN, h: 0 }).toHex()).toBe(colord({ l: 50, c: 0, h: 0 }).toHex());
  expect(colord({ l: 0.5, a: NaN, b: NaN, ok: true }).toHex()).toBe(
    colord({ l: 0.5, a: 0, b: 0, ok: true }).toHex()
  );
  expect(colord({ l: 0.5, c: NaN, h: 0, ok: true }).toHex()).toBe(
    colord({ l: 0.5, c: 0, h: 0, ok: true }).toHex()
  );
});
