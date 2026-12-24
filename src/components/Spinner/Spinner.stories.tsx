import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Spinner } from "./Spinner";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
} satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithWords: Story = {
  render: () => (
    <p style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <Spinner />
      Loading banks
    </p>
  ),
  play: async ({ canvas }) => {
    const spinner = canvas.getByText("Loading banks").querySelector("span")!;
    await expect(spinner).toHaveAttribute("aria-hidden", "true");
    await expect(spinner.getAnimations()[0]?.playState).toBe("running");
  },
};
