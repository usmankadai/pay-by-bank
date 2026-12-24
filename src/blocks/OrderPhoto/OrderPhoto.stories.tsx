import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { walnutDeskLamp } from "@/config/products";
import { OrderPhoto } from "./OrderPhoto";

const meta = {
  title: "Blocks/OrderPhoto",
  component: OrderPhoto,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: { product: walnutDeskLamp, light: "on" },
} satisfies Meta<typeof OrderPhoto>;

export default meta;

type Story = StoryObj<typeof meta>;

export const BeforeAnOrder: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Lumen House")).toBeVisible();
    await expect(canvas.getByRole("img")).toHaveAccessibleName(walnutDeskLamp.imageAlt);
    await expect(canvas.queryByText(/^Order/)).toBeNull();
  },
};

export const WithAnOrder: Story = {
  args: { order: { reference: "LH-204816", amountPence: 6400 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Order LH-204816")).toBeVisible();
    await expect(canvas.getByText("£64.00")).toBeVisible();
    // The words already describe the order, so the photo is not read out.
    await expect(canvas.queryByRole("img")).toBeNull();
  },
};

export const SmallPhone: Story = {
  globals: { viewport: { value: "smallPhone" } },
  args: { order: { reference: "LH-204816", amountPence: 6400 } },
  play: async ({ canvas, canvasElement }) => {
    // The price stays in the dark strip at the bottom, clear of the lit lamp.
    const photo = canvasElement.querySelector("header")!.getBoundingClientRect();
    const price = canvas.getByText("£64.00").getBoundingClientRect();
    await expect(photo.bottom - price.bottom).toBeLessThan(60);
  },
};

export const LongDetails: Story = {
  globals: { viewport: { value: "smallPhone" } },
  args: {
    product: { ...walnutDeskLamp, name: "Hand-finished walnut and brass desk lamp" },
    order: { reference: "LH-20481632640", amountPence: 118_000 },
  },
  play: async ({ canvasElement }) => {
    const photo = canvasElement.querySelector("header")!;
    await expect(photo.scrollWidth).toBeLessThanOrEqual(photo.clientWidth);
    await expect(photo.scrollHeight).toBeLessThanOrEqual(photo.clientHeight);
  },
};
