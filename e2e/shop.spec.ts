import { expect, type Page, test } from "@playwright/test";
import { type Choice, goToResult, paymentId } from "./journey";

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

test("one payment shows its history beside what the customer sees", async ({ page }) => {
  await goToResult(page, "Keep it pending");
  await page.getByRole("link", { name: "See what the shop sees" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Payment LH-\d{6}$/);
  await expect(page.getByRole("status")).toContainText("Pending. Don't ship yet.");

  // The phone shows the customer's real page, without taking the focus from this one.
  const phone = page.frameLocator("iframe");
  await expect(phone.locator("h1")).toHaveText("Waiting for your bank");
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("IFRAME");
  await expect(phone.getByText("Start the demo again")).toHaveCount(0);

  await page.getByRole("button", { name: "Demo: bank confirms the payment" }).click();
  await expect(page.getByRole("status")).toContainText("Paid. Ready to ship.");
  await expect(phone.locator("h1")).toHaveText("Payment received");
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("button")).toHaveCount(0);

  await page.getByRole("link", { name: "Back to payments" }).click();
  await expect(rowFor(page, "Paid")).toContainText("Ready to ship");
});

test("both pages update by themselves when the bank confirms", async ({ page, context }) => {
  await goToResult(page, "Lose the connection");
  const id = paymentId(page);
  await page.goto(`/shop/payments/${id}`);
  await expect(page.getByRole("status")).toContainText("Still checking. Don't ship yet.");

  const list = await context.newPage();
  await list.goto("/shop/payments");
  await expect(rowFor(list, "Still checking")).toBeVisible();

  const other = await context.newPage();
  await other.goto("/shop/payments");
  await other.getByRole("button", { name: /^Demo: bank confirms LH-/ }).click();
  await expect(rowFor(other, "Paid")).toBeVisible();

  // Nobody touches these two.
  await expect(page.getByRole("status")).toContainText("Paid. Ready to ship.", { timeout: 15_000 });
  await expect(rowFor(list, "Paid")).toBeVisible({ timeout: 15_000 });
});

test("another visitor cannot open my payment, even with its address", async ({ page, browser }) => {
  await goToResult(page, "Keep it pending");
  const address = `/shop/payments/${paymentId(page)}`;

  const visitor = await browser.newContext();
  const theirPage = await visitor.newPage();
  const response = await theirPage.goto(address);
  expect(response?.status()).toBe(404);
  await expect(theirPage.getByRole("heading", { level: 1 })).toHaveText(
    "We can't find that payment",
  );
  await visitor.close();
});

const choices: Choice[] = [
  "Approve payment",
  "Keep it pending",
  "Lose the connection",
  "Decline it",
  "Cancel",
  "Let it time out",
];

for (const choice of choices) {
  test(`the whole page fits on the phone after "${choice}"`, async ({ page }) => {
    await goToResult(page, choice);
    await page.getByRole("link", { name: "See what the shop sees" }).click();

    // Nobody can scroll it, so anything that does not fit would never be seen.
    const phone = page.frameLocator("iframe").locator("html");
    await expect(phone.locator("h1")).toBeVisible();
    const hidden = await phone.evaluate((html) => html.scrollHeight - html.clientHeight);
    expect(hidden).toBe(0);
  });
}
