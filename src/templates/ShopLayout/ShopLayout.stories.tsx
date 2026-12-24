import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { ShopLayout } from "./ShopLayout";

const meta = {
  title: "Templates/ShopLayout",
  component: ShopLayout,
  parameters: { layout: "fullscreen" },
  args: { mode: "demo", children: <h1 style={{ margin: 0 }}>The shop&apos;s page goes here</h1> },
} satisfies Meta<typeof ShopLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Phone: Story = { globals: { viewport: { value: "phone" } } };

export const Laptop: Story = { globals: { viewport: { value: "laptop" } } };

export const Sandbox: Story = {
  args: { mode: "sandbox" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Yapily's sandbox/)).toBeVisible();
  },
};
