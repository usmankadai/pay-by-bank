import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { DemoNotice } from "./DemoNotice";

const meta = {
  title: "Components/DemoNotice",
  component: DemoNotice,
  args: { mode: "demo" },
} satisfies Meta<typeof DemoNotice>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Demo: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/banks are made up, and no real money moves/)).toBeVisible();
  },
};

export const Sandbox: Story = {
  args: { mode: "sandbox" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Yapily's sandbox.*no real money moves/)).toBeVisible();
  },
};
