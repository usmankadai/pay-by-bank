import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { ShopStatus } from "./ShopStatus";

const meta = {
  title: "Components/ShopStatus",
  component: ShopStatus,
  args: { status: "pending", bankName: "Kestrel Bank" },
} satisfies Meta<typeof ShopStatus>;

export default meta;

type Story = StoryObj<typeof meta>;

const statuses = ["paid", "pending", "checking", "declined", "cancelled", "expired"] as const;

export const AllStatuses: Story = {
  render: ({ bankName }) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "626px" }}>
      {statuses.map((status) => (
        <ShopStatus key={status} status={status} bankName={bankName} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Only a paid order may be shipped.
    await expect(canvas.getAllByText(/Ready to ship/)).toHaveLength(1);
    await expect(canvas.getAllByText(/Don't ship yet/)).toHaveLength(2);
    await expect(canvas.getAllByText(/Nothing to ship/)).toHaveLength(3);
  },
};
