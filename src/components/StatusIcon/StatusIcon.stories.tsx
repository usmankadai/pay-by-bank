import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { StatusIcon } from "./StatusIcon";

const statuses = ["paid", "pending", "checking", "declined", "cancelled", "expired"] as const;

const meta = {
  title: "Components/StatusIcon",
  component: StatusIcon,
  args: { status: "paid" },
  render: ({ ring }) => (
    <ul style={{ display: "grid", gap: "0.75rem", margin: 0, padding: 0, listStyle: "none" }}>
      {statuses.map((status) => (
        <li key={status} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ width: "40px", height: "40px" }}>
            <StatusIcon status={status} ring={ring} />
          </span>
          {status}
        </li>
      ))}
    </ul>
  ),
} satisfies Meta<typeof StatusIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AllStatuses: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("img")).toBeNull();
    // Every status has its own shape, so nobody has to rely on the colour.
    const shapes = [...canvasElement.querySelectorAll("path")].map((path) =>
      path.getAttribute("d"),
    );
    await expect(new Set(shapes).size).toBe(6);
  },
};

export const WithARing: Story = { args: { ring: true } };
