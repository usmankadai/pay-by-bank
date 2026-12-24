import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { PaymentFilters } from "./PaymentFilters";

const meta = {
  title: "Components/PaymentFilters",
  component: PaymentFilters,
  args: { current: "attention" },
} satisfies Meta<typeof PaymentFilters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole("link");
    await expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/shop/payments",
      "/shop/payments?show=attention",
      "/shop/payments?show=paid",
      "/shop/payments?show=not-paid",
    ]);
    for (const link of links) await expect(link.offsetHeight).toBeGreaterThanOrEqual(44);

    // Screen readers say which one is chosen, so it is not shown by colour alone.
    const chosen = links.filter((link) => link.hasAttribute("aria-current"));
    await expect(chosen).toEqual([canvas.getByRole("link", { name: "Needs attention" })]);
  },
};
