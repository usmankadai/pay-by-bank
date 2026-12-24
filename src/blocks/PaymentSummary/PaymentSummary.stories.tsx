import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { walnutDeskLamp } from "@/config/products";
import { PaymentSummary } from "./PaymentSummary";

const meta = {
  title: "Blocks/PaymentSummary",
  component: PaymentSummary,
  args: {
    product: walnutDeskLamp,
    amountPence: 6400,
    payee: "Lumen House Ltd",
    bankName: "Kestrel Bank",
    reference: "LH-204816",
  },
  render: (args) => (
    <div style={{ maxWidth: "342px" }}>
      <PaymentSummary {...args} />
    </div>
  ),
} satisfies Meta<typeof PaymentSummary>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("£64.00")).toBeVisible();

    const names = canvas.getAllByRole("term").map((term) => term.textContent);
    const values = canvas.getAllByRole("definition").map((value) => value.textContent);
    await expect(names).toEqual(["To", "Account", "From", "Reference"]);
    await expect(values).toEqual([
      "Lumen House Ltd",
      "00-00-00, 12345678",
      "Kestrel Bank",
      "LH-204816",
    ]);
  },
};

export const LongNames: Story = {
  globals: { viewport: { value: "smallPhone" } },
  args: {
    product: { ...walnutDeskLamp, name: "Hand-finished walnut and brass desk lamp" },
    amountPence: 118_000,
    payee: "Lumen House Lighting and Home Furnishings Ltd",
    bankName: "The Royal Borough and County Building Society",
  },
  render: (args) => (
    <div style={{ width: "272px" }}>
      <PaymentSummary {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector("dl")!.parentElement!;
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
};
