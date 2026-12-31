import { Plugin } from "../extend";

export type HarmonyType =
  | "analogous"
  | "complementary"
  | "double-split-complementary"
  | "rectangle"
  | "split-complementary"
  | "tetradic"
  | "triadic";

declare module "../colord" {
  interface Colord {
    /**
     * Returns an array of harmony colors as `Colord` instances.
     */
    harmonies(type?: HarmonyType): Colord[];
  }
}

/**
 * A plugin adding functionality to generate harmony colors.
 * https://en.wikipedia.org/wiki/Harmony_(color)
 */
const harmoniesPlugin: Plugin = (ColordClass): void => {
  /**
   * Harmony colors are colors with particular hue shift of the original color.
   */
  const hueShifts: Record<HarmonyType, number[]> = {
    analogous: [-30, 0, 30],
    complementary: [0, 180],
    "double-split-complementary": [-30, 0, 30, 150, 210],
    rectangle: [0, 60, 180, 240],
    tetradic: [0, 90, 180, 270],
    triadic: [0, 120, 240],
    "split-complementary": [0, 150, 210],
  };

  ColordClass.prototype.harmonies = function (type = "complementary") {
    // An unknown type (only reachable from JavaScript, where there is no type check)
    // falls back to the default instead of throwing. `Array.isArray` also rejects
    // inherited names like "constructor", which a plain lookup would find
    const shifts = hueShifts[type];
    // The zero shift returns the original color: instances are immutable, and it skips an HSL round trip
    return (Array.isArray(shifts) ? shifts : hueShifts.complementary).map((shift) =>
      shift ? this.rotate(shift) : this
    );
  };
};

export default harmoniesPlugin;
