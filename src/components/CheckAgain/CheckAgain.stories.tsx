import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, waitFor } from "storybook/test";
import { CheckAgain } from "./CheckAgain";

const meta = {
  title: "Components/CheckAgain",
  component: CheckAgain,
  args: { bankName: "Kestrel Bank", onCheck: fn(async () => "14:32:05") },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "342px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CheckAgain>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeEmptyDOMElement();
  },
};

export const NoNews: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Check again" }));
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent(
        "Checked at 14:32:05. No news from Kestrel Bank yet.",
      ),
    );
    await expect(args.onCheck).toHaveBeenCalledTimes(1);
  },
};

export const Checking: Story = {
  // Never finishes, so the button stays as it is while we wait.
  args: { onCheck: fn(() => new Promise<string>(() => {})) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Check again" }));
    await expect(await canvas.findByRole("button", { name: "Checking…" })).toHaveFocus();
  },
};
