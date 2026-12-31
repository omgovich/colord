## 2.15.0

### Minor Changes

- New: parse `color(srgb ...)` and read `none` as 0 in the space-separated `rgb()` and `hsl()` ❤️ [@Mittalnew](https://github.com/Mittalnew)
- Reject color objects with a non-numeric channel or alpha instead of reading it as 0, so `{ r: 255, g: 0, b: 0, a: null }` is now invalid and falls back to black, not to a transparent red ❤️ [@baimocn](https://github.com/baimocn)
- Mix translucent colors with premultiplied alpha in `mix()`, `tints()`, `shades()` and `tones()`, as CSS `color-mix()` does, so a more transparent color adds less of its color and results change when the two colors differ in opacity ❤️ [@slaymed](https://github.com/slaymed)
- Mix unrounded channels and alpha in `mix()`, `tints()`, `shades()` and `tones()`, so results can shift slightly for colors with fractional channels or alpha: `#ff000080` and `#0000ff` mixed in RGB give `#5500aac0`, not `#5500aabf` ❤️ [@baimocn](https://github.com/baimocn)
- New: `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()` and `device-cmyk()` read `none` as 0, as CSS Color 4 and 5 require

### Patch Changes

- Fix: an alpha that is exactly half way between two thousandths rounds up, so `rgb(0 0 0 / 1.45%)` has the alpha 0.015, not 0.014 ❤️ [@bardrop](https://github.com/bardrop)
- Fix: Keep fractional RGB channels when parsing CMYK colors ❤️ [@yyyyt-png](https://github.com/yyyyt-png)
- Fix: `toCmyk()` rounds a key that is exactly half up, so `hsl(0 0% 98.5%)` gives `k: 2`, not `k: 1`
- Fix: `contrast()` and `isReadable()` give the same result whichever color of the pair comes first: only the second color used to be rounded to 8-bit channels ❤️ [@mokshupadhyay](https://github.com/mokshupadhyay)
- Simplify the Delta E formula behind `delta()`, with the same results
- Fix: `delta()` compares the unrounded LAB colors, so `#112299` and `#14259c` differ by 0.009, not 0.008 ❤️ [@loocnguyn](https://github.com/loocnguyn)
- Fix: export `CmykColor` and `CmykaColor` from `colord` ❤️ [@loaff123](https://github.com/loaff123)
- Fix: `getFormat()` accepts every color type that `colord()` accepts, such as `LabColor` or `AnyColor`, without a TypeScript error ❤️ [@loocnguyn](https://github.com/loocnguyn)
- Fix: `toHex()` writes the alpha byte nearest to the alpha, so `rgb(0 0 0 / 6.86%)` gives `#00000011`, not `#00000012`, and an alpha like `0.999` whose byte is 255 drops the alpha pair
- Convert HSV and HSL to RGB faster: the three channels read one table ❤️ [@g4lb](https://github.com/g4lb)
- Fix: `toLch()` and `toLchString()` take the chroma and hue from the unrounded Lab axes, so `#277985` has the chroma 26.33, not 26.34 ❤️ [@tathankochi](https://github.com/tathankochi)
- Fix: `toHsl()`, `toHsv()` and `toHwb()` round a lightness, value, whiteness or blackness that is exactly half up, so `hsl(0 0% 0.5%)` gives `l: 1`, not `l: 0` ❤️ [@samipuro](https://github.com/samipuro)
- Fix: `mix()` at a ratio of `0` or `1` returns the color unrounded, so `.mix("#fff", 0).darken(0.1)` gives the same result as `.darken(0.1)` ❤️ [@tgolob](https://github.com/tgolob)
- Fix: `toName({ closest: true })` parses the CSS color keywords once instead of on every call, which makes it about 7 times faster ❤️ [@bardrop](https://github.com/bardrop)
- Fix: `toOklch()` and `toOklchString()` take the chroma and hue from the unrounded OKLab axes, so `#00006c` has the chroma 0.16641, not 0.1664 ❤️ [@basil-k-aji-dev](https://github.com/basil-k-aji-dev)

## 2.14.1

### Patch Changes

- Fix: `brightness()` rounds a brightness that is exactly half up, so `rgb(0 177 84)` is 0.45, not 0.44 ❤️ [@simonkundrik](https://github.com/simonkundrik)
- Fix: `extend()` accepts a plugin that `require()` returns as `{ default }`, as in CodeSandbox. ❤️ [@astralarya](https://github.com/astralarya)
- Fix: a gray from LAB, LCH, OKLab, OKLCH or `mix()` comes out exactly gray, so `lch(50% 0 0)` is `hsl(0, 0%, 47%)`, not `hsl(152, 0%, 47%)`, and `colord("#000").mix("#070707")` is `#040404`, not `#030403` ❤️ [@anubhavlal07](https://github.com/anubhavlal07)
- Fix: `toHsl()`, `toHsv()`, `toHwb()` and `hue()` round a hue or saturation that is exactly half up, so `#007805` has the hue 123, not 122 ❤️ [@simonkundrik](https://github.com/simonkundrik)
- Fix: `mix()` and the palettes in RGB space round a channel that is exactly half up, so black mixed 58% of the way to `#191919` is `#0f0f0f`, not `#0e0e0e` ❤️ [@simonkundrik](https://github.com/simonkundrik)
- Fix: `tints(1)`, `shades(1)` and `tones(1)` return the original color, not a transparent black ❤️ [@simonkundrik](https://github.com/simonkundrik)

## 2.14.0

### Minor Changes

- New: `lab` plugin parses `lab()` strings and adds `toLabString()` ❤️ [@bardrop](https://github.com/bardrop)

### Patch Changes

- Fix: parsing CMYK colors rounds a channel that is exactly half up, so `device-cmyk(0% 0% 0% 90%)` is `#1a1a1a` and not `#191919` ❤️ [@simonkundrik](https://github.com/simonkundrik)
- Fix: parse plain numbers for saturation/lightness in space-separated `hsl()` and for whiteness/blackness in `hwb()`, such as `hsl(120 50 50)` and `hwb(120 20 30)` ❤️ [@bardrop](https://github.com/bardrop)
- Fix: `lab` plugin clamps a lightness above 100 to 100, as CSS Color 4 requires, such as `{ l: 130, a: -60, b: 60 }` ❤️ [@bardrop](https://github.com/bardrop)
- Fix: parse space-separated `rgb()` that mixes numbers and percentages, such as `rgb(10% 20 30)` ❤️ [@bardrop](https://github.com/bardrop)
- Fix: HSL, HSV and HWB conversions round a channel that is exactly half up, so `hwb(0 10% 0%)` is `#ff1a1a` as in browsers, not `#ff1919`; `grayscale()`, `rotate()`, `saturate()`, `lighten()` and `harmonies()` may shift such channels one step too ❤️ [@simonkundrik](https://github.com/simonkundrik)
- Fix: `toCmyk()` and `toCmykString()` round a percent that is exactly half up, so `#050808` is `c: 38`, not `c: 37`

## 2.13.0

### Minor Changes

- New `relative` option of `lighten`, `darken`, `saturate` and `desaturate` that scales the current value ❤️ [@EricRovell](https://github.com/EricRovell)

### Patch Changes

- Parse CSS color function strings faster: the number pattern now matches an integer without backtracking ❤️ [@g4lb](https://github.com/g4lb)
- Fix: `lch` plugin clamps a negative chroma to 0 instead of flipping the hue, such as `lch(50% -20 30)` ❤️ [@bardrop](https://github.com/bardrop)
- Fix: `lch` plugin parses a plain number lightness and a percentage chroma, such as `lch(52.2 72.2 56.2)` ❤️ [@Kernel-Hunter](https://github.com/Kernel-Hunter)
- Fix: `minify()` no longer picks an `hsl()` string that rounds to a different color
- Fix: `names` plugin no longer treats `"constructor"` and `"__proto__"` as valid colors ❤️ [@Kernel-Hunter](https://github.com/Kernel-Hunter)

## 2.12.0

### Minor Changes

- Parse numbers in scientific notation (`rgb(1e2 .5e1 0 / 25e-2)`), as the CSS spec allows

### Patch Changes

- Fix: Parse CSS angle units case-insensitively, so `hsl(0.25TURN 50% 50%)` means 90 degrees instead of 0.25 ❤️ [@blueDaydreaming725](https://github.com/blueDaydreaming725)
- Fix: Keep exact colors at the `mix()` endpoints and when only alpha differs, so a mixture into white no longer turns green after `.darken()` ❤️ [@feritcemkahraman](https://github.com/feritcemkahraman)
- Fix: Type plugin default imports correctly in ES modules under TypeScript's `node16` and `nodenext` resolution

## 2.11.0

### Minor Changes

- New `oklab` and `oklch` plugins to parse and convert OKLab and OKLCH colors (CSS Color 4)

## 2.10.1

### Patch Changes

- Fix: Read the alpha byte of a HEX color exactly, so `#cc88` no longer comes back as `#cccc8887` ❤️ [@spokodev](https://github.com/spokodev)
- Fix: Stop `minify` from turning down an alpha hex that holds the color exactly, and from returning nothing at all when every notation is switched off

## 2.10.0

- Improve `mix` plugin by adding an optional `"rgb"` interpolation mode to `mix`, `tints`, `tones` and `shades`

## 2.9.7

- Make HEX parsing and serialization more than 2x faster

## 2.9.6

- Fix: Rotate the unrounded hue so `rotate` and `harmonies` preserve the original color
- Fix: Normalize HWB whiteness + blackness over 100% to gray ❤️ [@spokodev](https://github.com/spokodev)

## 2.9.5

- Fix: Use adjusted chroma for the CIEDE2000 rotation term ❤️ [@maximilliangrand](https://github.com/maximilliangrand)
- Fix: Keep the hue within `[0, 360)` in every color model ❤️ [@sarathfrancis90](https://github.com/sarathfrancis90)

Both fixes change returned numbers for a small set of colors; `toHex()` output is unchanged. Snapshots holding `h: 360`, `"hsl(360, …)"` or a `delta()` value may need updating.

## 2.9.4

- Fix: Reject malformed color strings in linear time ❤️ [@GAP-dev](https://github.com/GAP-dev)

## 2.9.3

- Fix types export for TypeScript 4.7 ❤️ [@pkishorez](https://github.com/pkishorez)

## 2.9.2

- Fix: Add "package.json" to exports map

## 2.9.1

- Fix: Make minification lossless
- Fix: Minify to name only if color is opaque

## 2.9.0

- New plugin: Color string minification 🗜

## 2.8.0

- New `delta` method to calculate the perceived color difference between two colors ❤️ [@EricRovell](https://github.com/EricRovell)

## 2.7.0

- Improve `mix` plugin by adding new `tints`, `tones` and `shades` methods ❤️ [@EricRovell](https://github.com/EricRovell)

## 2.6.0

- Support "double split complementary" color harmony generation ❤️ [@EricRovell](https://github.com/EricRovell) & [@lbragile](https://github.com/lbragile)

## 2.5.0

- New `closest` option of `toName` method allows you to find the closest color if there is no exact match

## 2.4.0

- New plugin: Color harmonies generator ❤️ [@EricRovell](https://github.com/EricRovell)

## 2.3.0

- Add new `isEqual` method ❤️ [@EricRovell](https://github.com/EricRovell)

## 2.2.0

- New plugin: CMYK color space ❤️ [@EricRovell](https://github.com/EricRovell)

## 2.1.0

- Add new `hue` and `rotate` methods

## 2.0.1

- Improve the precision of alpha values

## 2.0.0

- Strict string color parsing conforming to the CSS Color Level specifications

## 1.7.2

- Simplify package "exports" field to improve different environments support

## 1.7.1

- Parse a color name disregarding the case

## 1.7.0

- New `getFormat` utility
- Support HWB color strings (CSS functional notation)
- Clamp LAB values as defined in CSS Color Level 4 specs

## 1.6.0

- Improvement: You can now use every angle unit supported by CSS (`deg`, `rad`, `grad`, `turn`)

## 1.5.0

- New utility: Random color generation

## 1.4.1

- Mix colors through CIE LAB color space

## 1.4.0

- New plugin: Color mixing
- Adjust XYZ, LAB and LCH conversions to the D50 white point ([according to the latest CSS specs](https://drafts.csswg.org/css-color-5/#color-spaces)).

## 1.3.1

- Support modern CSS notations of RGB, HSL and LCH color functions

## 1.3.0

- New plugin: CIE LCH color space

## 1.2.1

- Fix: Do not treat 7-digit hex as a valid color ❤️ [@subzey](https://github.com/subzey)
- Parser update: Turn NaN input values into valid numbers ❤️ [@subzey](https://github.com/subzey)

## 1.2.0

- New plugin: CIE LAB color space

## 1.1.1

- Make bundle 1% lighter

## 1.1.0

- Add `isValid` method

## 1.0

- An official production-ready release

## 0.10.2

- Sort named colors dictionary for better compression ❤️ [@subzey](https://github.com/subzey)

## 0.10.1

- Ignore `null` input in the parsers

## 0.10

- Shorten conversion method names (`toRgba` to `toRgb`, etc)

## 0.9.3

- New plugin: HWB color model
- More accurate HSL and HSV conversions

## 0.9.2

- Names plugin: Support "transparent" keyword

## 0.9.1

- Improve package exports

## 0.9

- Add CommonJS exports

## 0.8

- New plugin: a11y (Accessibility)

## 0.7

- New plugin: CIE XYZ color space

## 0.6.2

- 20% speed improvement ❤️ [@jeetiss](https://github.com/jeetiss)

## 0.6.1

- 100% code coverage

## 0.6

- Make plugin available in Parcel which doesn't support exports map yet
- Fix names plugin TS declarations export
- Documentation

## 0.5

- New plugin: CSS color names

## 0.4

- Make the library ESM-first
- Add code coverage reports

## 0.3

- Implement Plugin API

## 0.2

- Support 4 and 8 digit Hex

## 0.1

- Basic API
