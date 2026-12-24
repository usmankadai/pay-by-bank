import { describe, expect, it } from "vitest";
import { findHexColours } from "./findHexColours";

describe("findHexColours", () => {
  it("finds every colour in a gradient", () => {
    expect(findHexColours("linear-gradient(180deg, #1f2d50, #18233f)")).toEqual([
      "#1f2d50",
      "#18233f",
    ]);
  });

  it("finds colours the build has shortened", () => {
    expect(findHexColours("#fff")).toEqual(["#fff"]);
    expect(findHexColours("linear-gradient(#fff,#f4f6fb)")).toEqual(["#fff", "#f4f6fb"]);
  });

  it("finds nothing when there are no hex colours", () => {
    expect(findHexColours("rgb(20 32 61 / 13%)")).toEqual([]);
  });
});
