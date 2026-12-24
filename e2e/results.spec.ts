import { expect, test } from "@playwright/test";
import { type Choice, goToResult } from "./journey";

type Result = {
  choice: Choice;
  heading: string;
  keyLine: string;
  lamp: "on" | "dim" | "off";
  buttons: string[];
};

const results: Result[] = [
  {
    choice: "Approve payment",
    heading: "Payment received",
    keyLine: "Lumen House has your £64.00.",
    lamp: "on",
    buttons: [],
  },
  {
    choice: "Keep it pending",
    heading: "Waiting for your bank",
    keyLine: "Please don't pay again.",
    lamp: "dim",
    buttons: ["Check again", "Start the demo again"],
  },
  {
    choice: "Lose the connection",
    heading: "We're still checking",
    keyLine: "Please don't pay again yet.",
    lamp: "dim",
    buttons: ["Check again", "Start the demo again"],
  },
  {
    choice: "Decline it",
    heading: "Payment declined",
    keyLine: "No money has left your account.",
    lamp: "off",
    buttons: ["Try again", "Use a different bank"],
  },
  {
    choice: "Cancel",
    heading: "Payment cancelled",
    keyLine: "No money has left your account.",
    lamp: "off",
    buttons: ["Go back to payment", "Use a different bank"],
  },
  {
    choice: "Let it time out",
    heading: "Time ran out",
    keyLine: "No money has left your account.",
    lamp: "off",
    buttons: ["Start again", "Use a different bank"],
  },
];

for (const { choice, heading, keyLine, lamp, buttons } of results) {
  test(`"${choice}" shows "${heading}"`, async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));

    await goToResult(page, choice);

    await expect(page).toHaveTitle(heading);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeFocused();
    await expect(page.getByText(keyLine, { exact: true })).toBeVisible();
    await expect(page.getByRole("button")).toHaveText(buttons);

    // The "off" photo is always there, underneath the other two.
    const photo = (light: string) => page.locator(`header img[src*="lamp-${light}"]`);
    await expect(photo("on")).toHaveCSS("opacity", lamp === "on" ? "1" : "0");
    await expect(photo("dim")).toHaveCSS("opacity", lamp === "dim" ? "1" : "0");

    expect(errors).toEqual([]);
  });
}

test("works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await goToResult(page, "Decline it");
  await page.getByRole("button", { name: "Use a different bank" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Choose your bank");
  await context.close();
});
