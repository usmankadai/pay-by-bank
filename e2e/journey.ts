import type { Page } from "@playwright/test";

// The steps of the checkout, so each test can start from the one it needs.

export type Choice =
  | "Approve payment"
  | "Keep it pending"
  | "Lose the connection"
  | "Decline it"
  | "Cancel"
  | "Let it time out";

const resultPage = /\/pay\/[0-9a-f-]{36}$/;

export async function goToBankList(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Pay by bank" }).click();
  await page.waitForURL("**/bank");
}

export async function goToReview(page: Page) {
  await goToBankList(page);
  await page.getByRole("button", { name: "Kestrel Bank" }).click();
  await page.waitForURL("**/review");
}

// From "Check your payment" to the demo bank.
export async function continueToBank(page: Page) {
  await page.getByRole("button", { name: "Continue to Kestrel Bank" }).click();
  await page.waitForURL("**/demo-bank/*");
}

// Says what the demo bank should do, and waits for the result.
export async function choose(page: Page, choice: Choice) {
  // Each button's name also holds its note, such as "Decline it The bank says no".
  await page.getByRole("button", { name: choice }).click();
  await page.waitForURL(resultPage);
}

export async function goToResult(page: Page, choice: Choice) {
  await goToReview(page);
  await continueToBank(page);
  await choose(page, choice);
}

// Every checkout address holds the payment's ID.
export function paymentId(page: Page): string {
  const id = page.url().match(/[0-9a-f-]{36}/)?.[0];
  if (!id) throw new Error(`There is no payment ID in ${page.url()}`);
  return id;
}
