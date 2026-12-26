import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ShopPaymentNotFound } from "./ShopPaymentNotFound";

const meta = {
  title: "Screens/Shop payment not found",
  component: ShopPaymentNotFound,
  parameters: { layout: "fullscreen" },
  args: { mode: "demo" },
} satisfies Meta<typeof ShopPaymentNotFound>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Phone: Story = { globals: { viewport: { value: "phone" } } };

export const Laptop: Story = { globals: { viewport: { value: "laptop" } } };
