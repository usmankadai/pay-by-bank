import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { walnutDeskLamp } from "@/config/products";
import { ProductScreen } from "./ProductScreen";

const paymentId = "5f0c1c1e-8a53-4c1c-9a53-0c4f5d1f7b11";

const meta = {
  title: "Screens/Product",
  component: ProductScreen,
  parameters: { layout: "fullscreen" },
  args: { product: walnutDeskLamp, paymentId, onPay: fn() },
} satisfies Meta<typeof ProductScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Walnut desk lamp");
    await expect(canvas.getByText("£64.00")).toBeVisible();
    await expect(canvas.getByText(/no real money moves/)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Pay by bank" }));

    // The payment ID is all the browser sends. The price stays on the server.
    await expect(args.onPay).toHaveBeenCalledTimes(1);
    const form = (args.onPay as ReturnType<typeof fn>).mock.calls[0]![0] as FormData;
    await expect([...form.entries()]).toEqual([["paymentId", paymentId]]);
  },
};

export const SmallPhone: Story = {
  globals: { viewport: { value: "smallPhone" } },
  play: async ({ canvas }) => {
    // The customer can pay without scrolling, and nothing runs off the side.
    const button = canvas.getByRole("button", { name: "Pay by bank" });
    await expect(button.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};

export const Laptop: Story = { globals: { viewport: { value: "laptop" } } };
