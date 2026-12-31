import { RgbaColor } from "../types";
import { getLuminance } from "./getLuminance";

/**
 * Composites a color over another one (Porter-Duff "over").
 * A fully transparent pair has no visible color on either side.
 */
const composite = (front: RgbaColor, back: RgbaColor): RgbaColor => {
  const a = front.a + back.a * (1 - front.a);
  if (!a) return { r: 0, g: 0, b: 0, a };
  const channel = (f: number, b: number) => (f * front.a + b * back.a * (1 - front.a)) / a;
  return {
    r: channel(front.r, back.r),
    g: channel(front.g, back.g),
    b: channel(front.b, back.b),
    a,
  };
};

/**
 * Returns a contrast ratio for a color pair [1-21].
 * http://www.w3.org/TR/WCAG20/#contrast-ratiodef
 */
export const getContrast = (rgb1: RgbaColor, rgb2: RgbaColor): number => {
  // Each color is composited over the other, so transparent text takes the
  // background color (contrast 1) and the ratio stays symmetric (issue #93)
  const l1 = getLuminance(composite(rgb1, rgb2));
  const l2 = getLuminance(composite(rgb2, rgb1));
  return l1 > l2 ? (l1 + 0.05) / (l2 + 0.05) : (l2 + 0.05) / (l1 + 0.05);
};
