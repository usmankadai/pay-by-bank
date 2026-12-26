import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { PhoneFrame } from "./PhoneFrame";

const meta = {
  title: "Components/PhoneFrame",
  component: PhoneFrame,
  args: {
    url: "iframe.html?id=screens-payment-results--paid&viewMode=story",
    description: "Payment received. Lumen House has your £64.00.",
  },
} satisfies Meta<typeof PhoneFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  globals: { viewport: { value: "laptop" } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText(/^Payment received/)).toBeInTheDocument();
    // The page on it believes it is on a phone.
    await expect(canvasElement.querySelector("iframe")!.clientWidth).toBe(390);

    // It is only a picture, so Tab goes past it.
    await userEvent.tab();
    await expect(document.activeElement).toBe(document.body);
  },
};
