import { expect, test } from "vitest";
import { formatPence } from "./money";

test.each([
  [6400, "£64.00"],
  [3250, "£32.50"],
  [5, "£0.05"],
  [0, "£0.00"],
  [118000, "£1,180.00"],
])("shows %i pence as %s", (pence, shown) => {
  expect(formatPence(pence)).toBe(shown);
});
