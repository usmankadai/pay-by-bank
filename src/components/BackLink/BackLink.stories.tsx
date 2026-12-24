import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { BackLink } from "./BackLink";

const meta = {
  title: "Components/BackLink",
  component: BackLink,
  args: { href: "/", label: "Change bank" },
} satisfies Meta<typeof BackLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "Change bank" });
    await expect(link).toHaveAttribute("href", "/");
    await expect(link.offsetWidth).toBeGreaterThanOrEqual(44);
    await expect(link.offsetHeight).toBeGreaterThanOrEqual(44);

    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(link).outlineStyle).toBe("solid");
  },
};
