import { AnyColor } from "../types";
import { Plugin } from "../extend";
import { mix, MixingColorSpace } from "../manipulate/mix";
import { Colord } from "../colord";

declare module "../colord" {
  interface Colord {
    /**
     * Produces a mixture of two colors and returns a new Colord instance.
     * Mixes through CIE LAB color space by default;
     * pass "rgb" to interpolate RGB channels instead
     * (the way browsers and design tools composite translucent layers).
     */
    mix(color2: AnyColor | Colord, ratio?: number, space?: MixingColorSpace): Colord;

    /**
     * Generates a tints palette based on original color.
     */
    tints(count?: number, space?: MixingColorSpace): Colord[];

    /**
     * Generates a shades palette based on original color.
     */
    shades(count?: number, space?: MixingColorSpace): Colord[];

    /**
     * Generates a tones palette based on original color.
     */
    tones(count?: number, space?: MixingColorSpace): Colord[];
  }
}

/**
 * A plugin adding a color mixing utilities.
 */
const mixPlugin: Plugin = (ColordClass): void => {
  ColordClass.prototype.mix = function (color2, ratio = 0.5, space) {
    const instance2 = color2 instanceof ColordClass ? color2 : new ColordClass(color2);

    // The endpoints come back as they are: `toRgb()` would round the channels,
    // and the LAB round trip adds noise (issue #158)
    if (ratio === 0 || ratio === 1) return new ColordClass((ratio ? instance2 : this).rgba);

    // Mix the unrounded channels and alpha: `toRgb()` would round both inputs first,
    // so even a color mixed with itself would come back changed
    const mixture = mix(this.rgba, instance2.rgba, ratio, space);
    return new ColordClass(mixture);
  };

  /**
   * Generate a palette from mixing a source color with another.
   */
  function mixPalette(source: Colord, hex: string, count = 5, space?: MixingColorSpace): Colord[] {
    const palette = [];
    // A palette of one color has no step: 1 / 0 times the first index would be NaN
    const step = count > 1 ? 1 / (count - 1) : 0;
    for (let i = 0; i <= count - 1; i++) {
      // `step * i` can stop short of 1 (49 * (1 / 49) = 0.9999…), so the last step uses exactly 1
      palette.push(source.mix(hex, i === count - 1 && count > 1 ? 1 : step * i, space));
    }
    return palette;
  }

  ColordClass.prototype.tints = function (count, space) {
    return mixPalette(this, "#fff", count, space);
  };

  ColordClass.prototype.shades = function (count, space) {
    return mixPalette(this, "#000", count, space);
  };

  ColordClass.prototype.tones = function (count, space) {
    return mixPalette(this, "#808080", count, space);
  };
};

export default mixPlugin;
