import { LabaColor, AnyColor } from "../types";
import { Plugin } from "../extend";
import { parseLaba, roundLaba, rgbaToLaba } from "../colorModels/lab";
import { parseLabaString, rgbaToLabaString } from "../colorModels/labString";
import { getDeltaE00 } from "../get/getPerceivedDifference";
import { clamp, round } from "../helpers";

declare module "../colord" {
  interface Colord {
    /**
     * Converts a color to CIELAB color space and returns an object.
     * The object always includes `alpha` value [0, 1].
     */
    toLab(): LabaColor;

    /**
     * Converts a color to CIELAB color space and expresses it through the functional notation.
     * https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/lab
     */
    toLabString(): string;

    /**
     * Calculates the perceived color difference for two colors according to
     * [Delta E2000](https://en.wikipedia.org/wiki/Color_difference#CIEDE2000).
     * Returns a value in [0, 1] range.
     */
    delta(color?: AnyColor | Colord): number;
  }
}

/**
 * A plugin adding support for CIELAB color space.
 * https://en.wikipedia.org/wiki/CIELAB_color_space
 */
const labPlugin: Plugin = (ColordClass, parsers): void => {
  ColordClass.prototype.toLab = function () {
    return roundLaba(rgbaToLaba(this.rgba));
  };

  ColordClass.prototype.toLabString = function () {
    return rgbaToLabaString(this.rgba);
  };

  ColordClass.prototype.delta = function (color = "#FFF") {
    const compared = color instanceof ColordClass ? color : new ColordClass(color);
    // Both colors go in unrounded: `toLab()` keeps 2 decimals, which can change the last digit
    const delta = getDeltaE00(rgbaToLaba(this.rgba), rgbaToLaba(compared.rgba)) / 100;
    return clamp(round(delta, 3));
  };

  parsers.string.push([parseLabaString, "lab"]);
  parsers.object.push([parseLaba, "lab"]);
};

export default labPlugin;
