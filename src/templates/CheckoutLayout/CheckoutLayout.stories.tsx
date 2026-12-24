import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { walnutDeskLamp } from "@/config/products";
import { CheckoutLayout } from "./CheckoutLayout";

const meta = {
  title: "Templates/CheckoutLayout",
  component: CheckoutLayout,
  parameters: { layout: "fullscreen" },
  args: {
    product: walnutDeskLamp,
    light: "on",
    order: { reference: "LH-204816", amountPence: 6400 },
    children: <h1 style={{ margin: 0 }}>The current step goes here</h1>,
  },
} satisfies Meta<typeof CheckoutLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

function positions(canvasElement: HTMLElement) {
  return {
    photo: canvasElement.querySelector("header")!.getBoundingClientRect(),
    step: canvasElement.querySelector("main")!.getBoundingClientRect(),
  };
}

export const Phone: Story = {
  globals: { viewport: { value: "phone" } },
  play: async ({ canvasElement }) => {
    const { photo, step } = positions(canvasElement);
    await expect(step.width).toBe(photo.width);
    await expect(step.top).toBe(photo.bottom - 30);
  },
};

// No photo on a phone, for a step with a lot to read.
export const PlainPhone: Story = {
  globals: { viewport: { value: "phone" } },
  args: { variant: "plain" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("header")).not.toBeVisible();
    await expect(positions(canvasElement).step.top).toBe(0);
  },
};

export const Laptop: Story = {
  globals: { viewport: { value: "laptop" } },
  play: async ({ canvasElement }) => {
    const { photo, step } = positions(canvasElement);
    await expect(step.left).toBe(photo.right);
    await expect(step.top).toBe(photo.top);
  },
};
