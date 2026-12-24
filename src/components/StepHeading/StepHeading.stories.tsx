import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { StepHeading } from "./StepHeading";

const meta = {
  title: "Components/StepHeading",
  component: StepHeading,
  args: { children: "Choose your bank" },
} satisfies Meta<typeof StepHeading>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const heading = canvas.getByRole("heading", { level: 1, name: "Choose your bank" });
    await expect(heading).toHaveFocus();

    // Tab moves on and does not come back to it.
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(heading).not.toHaveFocus();
  },
};

export const Large: Story = { args: { size: "large", children: "Payment received" } };
