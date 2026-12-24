import { expect, test } from "vitest";
import { demoBanks } from "./demoBanks";

// How bright a colour looks, from 0 to 1. This is the formula WCAG uses.
function brightness(rgb: number[]) {
  const [red = 0, green = 0, blue = 0] = rgb.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const parts = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

// The accessibility checker cannot read text on a gradient, so check it here. The
// lightest part of the demo bank's header is 30% "from" and 70% "to".
test.each(demoBanks)("white text is readable on $name's colours", ({ icon }) => {
  const to = parts(icon.to);
  const lightest = parts(icon.from).map((value, i) => value * 0.3 + to[i]! * 0.7);

  expect(1.05 / (brightness(lightest) + 0.05)).toBeGreaterThanOrEqual(4.5);
});
