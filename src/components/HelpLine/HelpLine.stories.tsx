import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { HelpLine } from "./HelpLine";

const meta = {
  title: "Components/HelpLine",
  component: HelpLine,
  args: { reference: "LH-2048" },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "342px", paddingBlock: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HelpLine>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const phone = canvas.getByRole("link", { name: "020 7946 0000" });

    await expect(phone).toHaveAttribute("href", "tel:02079460000");
    await expect(phone.parentElement).toHaveTextContent(
      "Need help? Call 020 7946 0000 and quote LH-2048.",
    );

    // A tap 21px above or below the middle of the number still lands on the link.
    const box = phone.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    await expect(document.elementFromPoint(x, y - 21)).toBe(phone);
    await expect(document.elementFromPoint(x, y + 21)).toBe(phone);
  },
};

export const KeyboardFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    const phone = canvas.getByRole("link");
    await userEvent.tab();
    await expect(phone).toHaveFocus();
    await expect(getComputedStyle(phone).outlineStyle).toBe("solid");
  },
};

// The longest reference Yapily allows, in a space so narrow that the phone number
// and the reference would both split if we let them.
export const LongReference: Story = {
  args: { reference: "LH-20481234567890" },
  decorators: [
    (Story) => (
      <div style={{ width: "200px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    // One box means the text has not been split across two lines.
    await expect(canvas.getByRole("link").getClientRects()).toHaveLength(1);
    await expect(canvas.getByText("LH-20481234567890").getClientRects()).toHaveLength(1);

    const line = canvas.getByText(/Need help/);
    await expect(line.scrollWidth).toBeLessThanOrEqual(line.clientWidth);
  },
};
