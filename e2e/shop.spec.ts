import { expect, type Page, test } from "@playwright/test";
import { goToResult, paymentId } from "./journey";

// The shop's list of payments, from section 11 of AGENTS.md.

const rowFor = (page: Page, words: string) => page.getByRole("row").filter({ hasText: words });

test("lists each payment, with what the shop should do", async ({ page }) => {
  await goToResult(page, "Decline it");
  await goToResult(page, "Keep it pending");
  await page.goto("/shop/payments");

  // The newest is first.
  await expect(page.getByRole("rowheader")).toHaveCount(2);
  await expect(page.getByRole("row").nth(1)).toContainText("Don't ship yet");

  const pending = rowFor(page, "Pending");
  await expect(pending).toContainText("£64.00");
  await expect(pending).toContainText("Kestrel Bank");
  await expect(rowFor(page, "Declined")).toContainText("Nothing. Customer can retry");
  await expect(page.getByText("1 payment isn't settled yet.")).toBeVisible();

  await page.getByRole("link", { name: "Not paid" }).click();
  await expect(page).toHaveURL("/shop/payments?show=not-paid");
  await expect(page.getByRole("rowheader")).toHaveCount(1);
  await expect(rowFor(page, "Declined")).toBeVisible();
});

test("a second payment after trying again is listed too", async ({ page }) => {
  await goToResult(page, "Cancel");
  await page.getByRole("button", { name: "Go back to payment" }).click();
  await page.waitForURL("**/review");
  await page.goto("/shop/payments");

  // The new one has not reached the bank yet, so the shop does not need to see it.
  await expect(page.getByRole("rowheader")).toHaveCount(1);

  await page.goBack();
  await page.getByRole("button", { name: "Continue to Kestrel Bank" }).click();
  await page.getByRole("button", { name: "Approve payment" }).click();
  await expect(page.getByRole("heading", { name: "Payment received" })).toBeVisible();
  await page.goto("/shop/payments");
  await expect(page.getByRole("rowheader")).toHaveCount(2);
  await expect(rowFor(page, "Paid")).toContainText("Ready to ship");
});

test("another visitor cannot see my payments", async ({ page, browser }) => {
  await goToResult(page, "Approve payment");
  const id = paymentId(page);

  const visitor = await browser.newContext();
  const theirPage = await visitor.newPage();
  await theirPage.goto("/shop/payments");
  await expect(theirPage.getByText("No payments yet.")).toBeVisible();
  expect(await theirPage.content()).not.toContain(id);
  await visitor.close();
});
