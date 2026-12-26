import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { ProgressSteps } from "./ProgressSteps";

const meta = {
  title: "Components/ProgressSteps",
  component: ProgressSteps,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "342px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressSteps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Pending: Story = {
  args: {
    steps: [
      { label: "You approved £64.00", note: "Done", state: "done" },
      { label: "Kestrel Bank is sending it", note: "Happening now", state: "current" },
      { label: "Lumen House receives it", note: "We'll confirm your order", state: "todo" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const steps = canvas.getAllByRole("listitem");
    await expect(steps.map((step) => step.textContent)).toEqual([
      "You approved £64.00Done",
      "Kestrel Bank is sending itHappening now",
      "Lumen House receives itWe'll confirm your order",
    ]);

    // Only one step can be the current one.
    const current = canvasElement.querySelectorAll("[aria-current='step']");
    await expect(current).toHaveLength(1);
    await expect(current[0]).toHaveTextContent("Kestrel Bank is sending it");

    // A missing colour would make two circles look the same.
    const colours = steps.map((step) => getComputedStyle(step, "::before").borderTopColor);
    await expect(new Set(colours).size).toBe(3);
  },
};

export const AllDone: Story = {
  args: {
    steps: [
      { label: "You approved £64.00", note: "Done", state: "done" },
      { label: "Kestrel Bank sent it", note: "Done", state: "done" },
      { label: "Lumen House received it", note: "Done", state: "done" },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[aria-current]")).toBeNull();
  },
};

// The shop's side, where each note is a time.
export const History: Story = {
  args: {
    variant: "history",
    steps: [
      { label: "Payment created", note: "14:32", state: "done" },
      { label: "Kestrel Bank declined it", note: "14:33", state: "stopped" },
    ],
  },
  play: async ({ canvas }) => {
    // Green would make it look as if the payment had worked.
    const [done, stopped] = canvas
      .getAllByRole("listitem")
      .map((step) => getComputedStyle(step, "::before").backgroundColor);
    await expect(stopped).not.toBe(done);
  },
};

// The narrowest phone we support: 320px, less the page margins.
export const LongBankName: Story = {
  args: {
    steps: [
      { label: "You approved £64.00", note: "Done", state: "done" },
      {
        label: "The Royal Borough and County Building Society is sending it",
        note: "Happening now",
        state: "current",
      },
      { label: "Lumen House receives it", note: "We'll confirm your order", state: "todo" },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ width: "272px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
};
