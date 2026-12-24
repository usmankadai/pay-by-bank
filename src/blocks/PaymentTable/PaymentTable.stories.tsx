import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { PaymentTable } from "./PaymentTable";
import { sampleNow, samplePayments } from "./samplePayments";

const meta = {
  title: "Blocks/PaymentTable",
  component: PaymentTable,
  args: { payments: Object.values(samplePayments), now: sampleNow },
} satisfies Meta<typeof PaymentTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Laptop: Story = {
  globals: { viewport: { value: "laptop" } },
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("row").slice(1);
    const lastCells = rows.map((row) => within(row).getAllByRole("cell").at(-1)!.textContent);
    await expect(lastCells).toEqual([
      "Don't ship yet",
      "Don't ship yet",
      "Ready to ship",
      "Nothing. Customer can retry",
      "Nothing. Customer can retry",
      "Nothing. Order was dropped",
    ]);
  },
};

export const Phone: Story = {
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    // It no longer looks like a table, but it still is one to a screen reader.
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(6);
    await expect(canvas.getByRole("rowheader", { name: "LH-204816" })).toBeVisible();
  },
};

export const LongBankName: Story = {
  globals: { viewport: { value: "smallPhone" } },
  args: {
    payments: [
      {
        ...samplePayments.expired,
        bank: { id: "long", name: "The Northern Counties and Islands Building Society" },
      },
    ],
  },
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};
