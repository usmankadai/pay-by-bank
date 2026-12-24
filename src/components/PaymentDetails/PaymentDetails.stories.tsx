import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { PaymentDetails } from "./PaymentDetails";

const meta = {
  title: "Components/PaymentDetails",
  component: PaymentDetails,
  args: {
    payee: "Lumen House Ltd",
    amountPence: 6400,
    bankName: "Kestrel Bank",
    reference: "LH-2048",
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "342px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PaymentDetails>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const names = canvas.getAllByRole("term").map((term) => term.textContent);
    const values = canvas.getAllByRole("definition").map((value) => value.textContent);

    await expect(names).toEqual(["To", "Amount", "From", "Reference"]);
    await expect(values).toEqual(["Lumen House Ltd", "£64.00", "Kestrel Bank", "LH-2048"]);
  },
};

// The narrowest phone we support: 320px, less the page margins.
export const LongNames: Story = {
  args: {
    payee: "Lumen House Lighting and Home Furnishings Ltd",
    bankName: "The Royal Borough and County Building Society",
    reference: "LH-20481234567890",
  },
  decorators: [
    (Story) => (
      <div style={{ width: "272px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    for (const value of canvas.getAllByRole("definition")) {
      await expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth);
    }
  },
};
