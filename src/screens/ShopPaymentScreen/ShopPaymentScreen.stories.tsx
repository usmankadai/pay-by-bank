import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { sampleNow, samplePayments } from "@/blocks/PaymentTable/samplePayments";
import { walnutDeskLamp } from "@/config/products";
import { ShopPaymentScreen } from "./ShopPaymentScreen";

// On the site the phone shows the customer's real page. Here it shows the story
// of that page.
const customerStory = (name: string) =>
  `iframe.html?id=screens-payment-results--${name}&viewMode=story`;

const meta = {
  title: "Screens/Shop payment",
  component: ShopPaymentScreen,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "laptop" } },
  args: {
    product: walnutDeskLamp,
    payment: samplePayments.pending,
    customerUrl: customerStory("pending"),
    now: sampleNow,
    mode: "demo",
    onCheck: fn(async () => {}),
    onConfirm: fn(async () => {}),
  },
} satisfies Meta<typeof ShopPaymentScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Pending: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Payment LH-204816");
    await expect(canvas.getByRole("status")).toHaveTextContent("Pending. Don't ship yet.");
    await expect(canvas.getAllByRole("listitem").map((step) => step.textContent)).toEqual([
      "Payment created14:32",
      "Customer approved it at Kestrel Bank14:33",
      "Bank is sending the moneyNow",
      "Money receivedWaiting",
    ]);

    // The phone is only a picture, so its words are there for screen readers too.
    await expect(
      canvas.getByText(/^Waiting for your bank\. Please don't pay again\./),
    ).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Demo: bank confirms the payment" }));
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
  },
};

export const StillChecking: Story = {
  args: { payment: samplePayments.checking, customerUrl: customerStory("still-checking") },
};

// Nothing left to wait for, so there is no button and the page stops checking.
export const Paid: Story = {
  args: { payment: samplePayments.paid, customerUrl: customerStory("paid") },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Paid. Ready to ship.");
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.queryByText("This page updates by itself.")).toBeNull();
  },
};

export const Declined: Story = {
  args: { payment: samplePayments.declined, customerUrl: customerStory("declined") },
};

// A real bank confirms its own payments.
export const Sandbox: Story = {
  args: { mode: "sandbox", onConfirm: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByText("This page updates by itself.")).toBeVisible();
  },
};

export const Phone: Story = { globals: { viewport: { value: "phone" } } };

export const SmallPhone: Story = {
  globals: { viewport: { value: "smallPhone" } },
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};
