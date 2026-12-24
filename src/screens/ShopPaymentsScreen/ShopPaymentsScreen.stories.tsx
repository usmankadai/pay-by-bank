import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { sampleNow, samplePayments } from "@/blocks/PaymentTable/samplePayments";
import { ShopPaymentsScreen } from "./ShopPaymentsScreen";

const meta = {
  title: "Screens/Shop payments",
  component: ShopPaymentsScreen,
  parameters: { layout: "fullscreen" },
  args: {
    payments: Object.values(samplePayments),
    filter: "all",
    now: sampleNow,
    mode: "demo",
    onCheck: fn(async () => {}),
    onConfirm: fn(async () => {}),
  },
} satisfies Meta<typeof ShopPaymentsScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Laptop: Story = {
  globals: { viewport: { value: "laptop" } },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Payments");
    await expect(canvas.getByText(/^2 payments aren't settled yet/)).toBeVisible();
    await expect(canvas.getAllByRole("rowheader")).toHaveLength(6);

    // The button is for the newest payment that is still waiting.
    await userEvent.click(canvas.getByRole("button", { name: "Demo: bank confirms LH-204816" }));
    await expect((args.onConfirm as ReturnType<typeof fn>).mock.calls[0]![0]).toBe("LH-204816");
  },
};

export const Phone: Story = { globals: { viewport: { value: "phone" } } };

export const SmallPhone: Story = {
  globals: { viewport: { value: "smallPhone" } },
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};

export const NeedsAttention: Story = {
  globals: { viewport: { value: "laptop" } },
  args: { filter: "attention" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("rowheader")).toHaveLength(2);
  },
};

export const OneWaiting: Story = {
  args: { payments: [samplePayments.checking, samplePayments.paid] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("1 payment isn't settled yet. Wait before you ship it."),
    ).toBeVisible();
  },
};

export const NothingInThisFilter: Story = {
  args: { payments: [samplePayments.paid], filter: "attention" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Every payment is settled.")).toBeVisible();
    await expect(canvas.getByText("No payments need your attention.")).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
    // Nothing is waiting, so there is nothing to confirm or check.
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.queryByText("This page updates by itself.")).toBeNull();
  },
};

export const NoPayments: Story = {
  args: { payments: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Go to the lamp" })).toHaveAttribute("href", "/");
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};
