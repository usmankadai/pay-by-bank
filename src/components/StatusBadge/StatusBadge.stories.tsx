import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { StatusBadge } from "./StatusBadge";

const meta = {
  title: "Components/StatusBadge",
  component: StatusBadge,
  args: { status: "pending" },
} satisfies Meta<typeof StatusBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

// Change the status in the Controls panel.
export const OneStatus: Story = {};

export const AllStatuses: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
      <StatusBadge status="paid" />
      <StatusBadge status="pending" />
      <StatusBadge status="checking" />
      <StatusBadge status="declined" />
      <StatusBadge status="cancelled" />
      <StatusBadge status="expired" />
    </div>
  ),
  play: async ({ canvas }) => {
    // Colour alone must never carry the status, so each badge says it in words.
    const words = ["Paid", "Pending", "Still checking", "Declined", "Cancelled", "Timed out"];
    const backgrounds = new Set<string>();

    for (const word of words) {
      const badge = canvas.getByText(word);
      await expect(badge).toBeVisible();
      backgrounds.add(getComputedStyle(badge).backgroundColor);
    }

    // A missing colour would make two badges look the same.
    await expect(backgrounds.size).toBe(words.length);
  },
};
