import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { continueToBank, goToBankList, goToResult, goToReview } from "./journey";

// The same rules as in Storybook. WCAG 2.2 AA includes every A and AA rule from
// 2.0 and 2.1.
const rules = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

const screens: {
  title: string | RegExp;
  // Only needed when the title changes each time.
  name?: string;
  open: (page: Page) => Promise<unknown>;
}[] = [
  { title: "Pay by bank demo", open: (page) => page.goto("/") },
  { title: "Choose your bank", open: goToBankList },
  { title: "Check your payment", open: goToReview },
  {
    title: "Approve this payment",
    open: async (page) => {
      await goToReview(page);
      await continueToBank(page);
    },
  },
  { title: "Payment received", open: (page) => goToResult(page, "Approve payment") },
  { title: "Waiting for your bank", open: (page) => goToResult(page, "Keep it pending") },
  { title: "We're still checking", open: (page) => goToResult(page, "Lose the connection") },
  { title: "Payment declined", open: (page) => goToResult(page, "Decline it") },
  { title: "Payment cancelled", open: (page) => goToResult(page, "Cancel") },
  { title: "Time ran out", open: (page) => goToResult(page, "Let it time out") },
  {
    title: "Payments",
    open: async (page) => {
      await goToResult(page, "Keep it pending");
      await page.goto("/shop/payments");
    },
  },
  {
    title: /^Payment LH-/,
    name: "One payment",
    open: async (page) => {
      await goToResult(page, "Keep it pending");
      await page.getByRole("link", { name: "See what the shop sees" }).click();
      await page.waitForURL("**/shop/payments/*");
    },
  },
  { title: "Payment not found", open: (page) => page.goto("/shop/payments/unknown") },
  { title: "Order not found", open: (page) => page.goto("/pay/unknown") },
  { title: "Page not found", open: (page) => page.goto("/unknown") },
];

for (const colorScheme of ["dark", "light"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const { title, name, open } of screens) {
      test(name ?? String(title), async ({ page }) => {
        await open(page);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        // Next.js can send the title a moment after the page, so wait for it.
        await expect(page).toHaveTitle(title);

        const { violations } = await new AxeBuilder({ page }).withTags(rules).analyze();
        expect(violations).toEqual([]);

        // The narrowest screen we support must not scroll sideways.
        await page.setViewportSize({ width: 320, height: 640 });
        const extraWidth = await page.evaluate(() => {
          const { scrollWidth, clientWidth } = document.documentElement;
          return scrollWidth - clientWidth;
        });
        expect(extraWidth).toBe(0);
      });
    }
  });
}

test("the whole journey works with only a keyboard", async ({ page }) => {
  // Presses Tab until the focus is on the button, as a customer would.
  async function tabTo(name: string) {
    const button = page.getByRole("button", { name });
    await expect(button).toBeVisible();

    for (let presses = 0; presses < 20; presses++) {
      await page.keyboard.press("Tab");
      if (await button.evaluate((element) => element === document.activeElement)) {
        // They must be able to see where they are.
        await expect(button).toHaveCSS("outline-style", "solid");
        return;
      }
    }
    throw new Error(`Tab never reached "${name}"`);
  }

  const heading = page.getByRole("heading", { level: 1 });

  await page.goto("/");
  await tabTo("Pay by bank");
  await page.keyboard.press("Enter");

  await expect(heading).toHaveText("Choose your bank");
  await expect(heading).toBeFocused();
  await tabTo("Northwold");
  await page.keyboard.press("Enter");

  await expect(heading).toHaveText("Check your payment");
  await expect(heading).toBeFocused();
  await tabTo("Continue to Northwold");
  await page.keyboard.press("Enter");

  await expect(heading).toHaveText("Approve this payment?");
  await expect(heading).toBeFocused();
  await tabTo("Approve payment");
  await page.keyboard.press("Enter");

  await expect(heading).toHaveText("Payment received");
  await expect(heading).toBeFocused();
});
