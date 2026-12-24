import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { demoBanks } from "@/config/demoBanks";
import { BankTile } from "./BankTile";

const kestrel = demoBanks.find((bank) => bank.id === "kestrel-bank")!;

const meta = {
  title: "Components/BankTile",
  component: BankTile,
  args: { bank: kestrel, onClick: fn() },
  // The width of one tile when two sit side by side on a phone.
  render: (args) => (
    <div style={{ width: "165px" }}>
      <BankTile {...args} />
    </div>
  ),
} satisfies Meta<typeof BankTile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    // The icon adds nothing to the name a screen reader reads out.
    const tile = canvas.getByRole("button", { name: "Kestrel Bank" });

    await userEvent.click(tile);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(tile).toHaveAttribute("type", "button");
    await expect(tile.offsetHeight).toBeGreaterThanOrEqual(54);
  },
};

export const KeyboardFocus: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const tile = canvas.getByRole("button");

    await userEvent.tab();
    await expect(tile).toHaveFocus();
    await expect(getComputedStyle(tile).outlineStyle).toBe("solid");

    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

export const LongName: Story = {
  args: {
    bank: { ...kestrel, name: "The Royal Borough and County Building Society" },
  },
  play: async ({ canvas }) => {
    const tile = canvas.getByRole("button");
    await expect(tile.scrollWidth).toBeLessThanOrEqual(tile.clientWidth);
  },
};

export const AllDemoBanks: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, 165px)",
        gap: "12px",
      }}
    >
      {demoBanks.map((bank) => (
        <BankTile key={bank.id} {...args} bank={bank} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const names = canvas.getAllByRole("button").map((tile) => tile.textContent);
    await expect(names).toEqual([
      "Alder Bank",
      "Beacon",
      "Castlegate",
      "Harbour Bank",
      "Kestrel Bank",
      "Northwold",
    ]);
  },
};
