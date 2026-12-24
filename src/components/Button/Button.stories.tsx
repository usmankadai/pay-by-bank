import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { Button } from "./Button";
import { ButtonLink } from "./ButtonLink";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { children: "Pay by bank" },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Pay by bank" });

    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    // It must not submit a form by accident.
    await expect(button).toHaveAttribute("type", "button");
    await expect(button.offsetHeight).toBeGreaterThanOrEqual(54);
  },
};

export const Secondary: Story = {
  args: { children: "Use a different bank", variant: "secondary" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button").offsetHeight).toBeGreaterThanOrEqual(54);
  },
};

// How the two sit together on a result page. The page sets the width, not the button.
export const Together: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "342px" }}>
      <Button {...args}>Try again</Button>
      <Button {...args} variant="secondary">
        Use a different bank
      </Button>
    </div>
  ),
};

export const KeyboardFocus: Story = {
  args: { children: "Check again" },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button");

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineStyle).toBe("solid");

    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

// A long bank name on the narrowest phone we support: 320px, less the page margins.
export const LongLabel: Story = {
  args: { children: "Continue to The Royal Borough and County Building Society" },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", width: "272px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button");
    await expect(button.offsetWidth).toBeLessThanOrEqual(272);
    await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
  },
};

// The same look for going to another page.
export const AsALink: Story = {
  render: () => <ButtonLink href="/">Back to the start</ButtonLink>,
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Back to the start" });
    await expect(link).toHaveAttribute("href", "/");
    await expect(link.offsetHeight).toBeGreaterThanOrEqual(54);
  },
};
