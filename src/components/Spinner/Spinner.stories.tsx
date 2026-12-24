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
    <div style={{ display: "grid", gap: "1rem", justifyItems: "center" }}>
      <Spinner />
      <p style={{ margin: 0 }}>Loading banks</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const spinner = canvasElement.querySelector("svg")!;
    await expect(spinner).toHaveAttribute("aria-hidden", "true");
    // Something inside it is moving.
    const [animation] = spinner.getAnimations({ subtree: true });
    await expect(animation?.playState).toBe("running");
  },
};
