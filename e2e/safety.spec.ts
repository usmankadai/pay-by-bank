import { expect, test } from "@playwright/test";
import {
  choose,
  continueToBank,
  goToBankList,
  goToResult,
  goToReview,
  paymentId,
} from "./journey";

// The rules in section 7 of AGENTS.md that a customer could break by accident,
// or on purpose, from their browser.

test("pressing Pay twice makes one payment", async ({ page }) => {
  // Every answer to the button says which payment to go to.
  const payments = new Set<string>();
  page.on("response", (response) => {
    const next = response.headers()["x-action-redirect"];
    if (next) payments.add(next);
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Pay by bank" }).dblclick();
  await page.waitForURL("**/bank");
  await page.waitForLoadState("networkidle");

  expect(payments.size).toBe(1);
});

test("paying in two tabs makes one payment", async ({ page, context }) => {
  // Both tabs open before there is any payment.
  const secondTab = await context.newPage();
  await secondTab.goto("/");
  await goToBankList(page);

  await secondTab.getByRole("button", { name: "Pay by bank" }).click();
  await secondTab.waitForURL("**/bank");
  expect(paymentId(secondTab)).toBe(paymentId(page));
});

test("refreshing or going back from the result does not pay again", async ({ page }) => {
  await goToResult(page, "Approve payment");
  const result = page.url();
  const heading = page.getByRole("heading", { name: "Payment received" });

  await page.reload();
  await expect(heading).toBeVisible();

  await page.goBack();
  await expect(heading).toBeVisible();
  await expect(page).toHaveURL(result);
});

test("the result is still there in a new tab", async ({ page, context }) => {
  await goToResult(page, "Keep it pending");
  const result = page.url();
  await page.close();

  const later = await context.newPage();
  await later.goto(result);
  await expect(later.getByRole("heading", { level: 1 })).toHaveText("Waiting for your bank");
});

test("a pending payment cannot be paid for again", async ({ page }) => {
  await goToResult(page, "Keep it pending");
  const result = page.url();

  // Every way back to an earlier step leads to the result.
  for (const step of ["/bank", "/review"]) {
    await page.goto(result + step);
    await expect(page).toHaveURL(result);
  }
  await page.goto(`/demo-bank/${paymentId(page)}`);
  await expect(page).toHaveURL(result);

  await page.goto("/");
  await page.getByRole("button", { name: "Pay by bank" }).click();
  await expect(page).toHaveURL(result);

  await page.getByRole("button", { name: "Check again" }).click();
  await expect(page.getByRole("status")).toContainText("No news from Kestrel Bank yet.");
});

test("changing the amount in the browser has no effect", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("form").evaluate((form) => {
    for (const name of ["amountPence", "amount", "price", "pricePence"]) {
      const field = document.createElement("input");
      field.type = "hidden";
      field.name = name;
      field.value = "1";
      form.append(field);
    }
  });
  await page.getByRole("button", { name: "Pay by bank" }).click();
  await page.waitForURL("**/bank");
  await page.getByRole("button", { name: "Kestrel Bank" }).click();
  await page.waitForURL("**/review");
  await continueToBank(page);
  // The amount the bank is asked for.
  await expect(page.getByRole("main").getByText("£64.00")).toBeVisible();

  await choose(page, "Approve payment");
  await expect(page.getByText("Lumen House has your £64.00.")).toBeVisible();
});

test("editing the address the bank sends you back to has no effect", async ({ page }) => {
  await goToResult(page, "Decline it");
  const id = paymentId(page);

  await page.goto(`/pay/callback?payment=${id}&status=paid&outcome=paid`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Payment declined");
});

test("skipping the bank does not count as paying", async ({ page }) => {
  await goToReview(page);
  await page.goto(`/pay/callback?payment=${paymentId(page)}&status=paid`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Check your payment");
});

test("trying again makes one new payment, even from two tabs", async ({ page, context }) => {
  await goToResult(page, "Decline it");
  const declined = page.url();
  const secondTab = await context.newPage();
  await secondTab.goto(declined);

  await page.getByRole("button", { name: "Try again" }).dblclick();
  await page.waitForURL("**/review");
  await secondTab.getByRole("button", { name: "Use a different bank" }).click();
  await secondTab.waitForURL("**/bank");

  expect(declined).not.toContain(paymentId(page));
  expect(paymentId(secondTab)).toBe(paymentId(page));

  await continueToBank(page);
  await choose(page, "Approve payment");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Payment received");

  // The first payment keeps its own answer.
  await page.goto(declined);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Payment declined");
});

test("a new order after a paid one is a new payment", async ({ page }) => {
  await goToResult(page, "Approve payment");
  const paid = paymentId(page);

  await page.getByRole("link", { name: "Back to the start" }).click();
  await page.getByRole("button", { name: "Pay by bank" }).click();
  await page.waitForURL("**/bank");
  expect(paymentId(page)).not.toBe(paid);
});

test("another site cannot show the checkout inside its own page", async ({ page }) => {
  const refused = page.waitForEvent("console", (message) =>
    message.text().includes("frame-ancestors"),
  );

  // To a browser, 127.0.0.1 is a different site from localhost, even though both
  // are this computer.
  await page.goto("/");
  const address = new URL(page.url());
  address.hostname = "127.0.0.1";
  await page.evaluate((src) => {
    const frame = document.createElement("iframe");
    frame.src = src;
    document.body.append(frame);
  }, address.href);
  await refused;
  await expect(page.frameLocator("iframe").getByRole("heading", { level: 1 })).toHaveCount(0);
});
