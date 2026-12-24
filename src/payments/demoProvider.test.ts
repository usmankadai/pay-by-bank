import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { demoProvider } from "./demoProvider";
import { newPayment } from "./payment";

const payment = newPayment(walnutDeskLamp, randomUUID());

test("lists the six demo banks", async () => {
  expect(await demoProvider.listBanks()).toHaveLength(6);
});

test("sends the customer to the demo bank", async () => {
  expect(await demoProvider.startAuthorisation(payment, "beacon")).toEqual({
    redirectUrl: `/demo-bank/${payment.id}`,
  });
});

test("refuses a bank that is not on the list", async () => {
  await expect(demoProvider.startAuthorisation(payment, "unknown")).rejects.toThrow("Unknown bank");
});

test("is still created until the visitor chooses what happens", async () => {
  expect(await demoProvider.getStatus(payment)).toBe("created");
});

test.each(["paid", "pending", "checking", "declined", "cancelled", "expired"] as const)(
  "reports %s when the visitor chose it",
  async (demoOutcome) => {
    const answered = { ...payment, demoOutcome };
    expect(await demoProvider.completeAuthorisation(answered, new URLSearchParams())).toBe(
      demoOutcome,
    );
    expect(await demoProvider.getStatus(answered)).toBe(demoOutcome);
  },
);

test("does not believe the address the customer comes back on", async () => {
  const edited = new URLSearchParams({ status: "paid", demoOutcome: "paid" });
  const declined = { ...payment, demoOutcome: "declined" as const };

  expect(await demoProvider.completeAuthorisation(declined, edited)).toBe("declined");
  expect(await demoProvider.completeAuthorisation(payment, edited)).toBe("created");
});
