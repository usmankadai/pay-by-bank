import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { walnutDeskLamp } from "@/config/products";
import { ReviewScreen } from "./ReviewScreen";

const meta = {
  title: "Screens/Check your payment",
  component: ReviewScreen,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: {
    product: walnutDeskLamp,
    payment: { reference: "LH-204816", amountPence: 6400, payee: "Lumen House Ltd" },
    bankName: "Kestrel Bank",
    mode: "demo",
    changeBankHref: "/pay/123/bank",
    onContinue: fn(),
  },
} satisfies Meta<typeof ReviewScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveFocus();
    // The large photo is left out on a phone, to make room for the details.
    await expect(canvasElement.querySelector("header")).not.toBeVisible();
    await expect(canvas.getByRole("link", { name: "Change bank" })).toHaveAttribute(
      "href",
      "/pay/123/bank",
    );
    await expect(canvas.getAllByRole("listitem").map((step) => step.textContent)).toEqual([
      "We take you to Kestrel Bank.",
      "You log in there and approve the £64.00. We never see your login details.",
      "Your bank brings you back here.",
    ]);
    await expect(canvas.getByText(/no real money moves/)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Continue to Kestrel Bank" }));
    await expect(args.onContinue).toHaveBeenCalledTimes(1);
  },
};

export const Laptop: Story = {
  globals: { viewport: { value: "laptop" } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("header")).toBeVisible();
  },
};

export const LongBankName: Story = {
  globals: { viewport: { value: "smallPhone" } },
  args: { bankName: "The Royal Borough and County Building Society" },
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};
