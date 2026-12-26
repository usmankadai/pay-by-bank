import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, waitFor } from "storybook/test";
import { LiveUpdates } from "./LiveUpdates";

const meta = {
  title: "Components/LiveUpdates",
  component: LiveUpdates,
  args: { onCheck: fn(async () => {}) },
} satisfies Meta<typeof LiveUpdates>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("This page updates by itself.")).toBeVisible();
    await expect(args.onCheck).not.toHaveBeenCalled();
    await waitFor(() => expect(args.onCheck).toHaveBeenCalledTimes(1), { timeout: 5000 });
  },
};

// Losing the connection for a moment must not stop the checks.
export const KeepsTrying: Story = {
  args: {
    onCheck: fn(async () => {
      throw new Error("Offline");
    }),
  },
  play: async ({ args }) => {
    await waitFor(() => expect(args.onCheck).toHaveBeenCalledTimes(2), { timeout: 10_000 });
  },
};
