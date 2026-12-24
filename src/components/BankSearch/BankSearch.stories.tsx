import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { demoBanks } from "@/config/demoBanks";
import { BankSearch } from "./BankSearch";
import { BankSearchLoading } from "./BankSearchLoading";

const meta = {
  title: "Components/BankSearch",
  component: BankSearch,
  args: { banks: demoBanks, onChoose: fn() },
  // The space inside the page margins on a 390px phone.
  render: (args) => (
    <div style={{ maxWidth: "342px" }}>
      <BankSearch {...args} />
    </div>
  ),
} satisfies Meta<typeof BankSearch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(6);
    await expect(canvas.getByRole("heading")).toHaveTextContent("Popular banks");

    // Two tiles side by side, and the longest single word is not broken up.
    const alder = canvas.getByRole("button", { name: "Alder Bank" });
    const beacon = canvas.getByRole("button", { name: "Beacon" });
    await expect(alder.getBoundingClientRect().top).toBe(beacon.getBoundingClientRect().top);
    const word = canvas.getByText("Castlegate");
    await expect(word.offsetHeight).toBeLessThan(25);

    await userEvent.click(canvas.getByRole("button", { name: "Kestrel Bank" }));
    await expect(args.onChoose).toHaveBeenCalledTimes(1);
    const form = (args.onChoose as ReturnType<typeof fn>).mock.calls[0]![0] as FormData;
    await expect([...form.entries()]).toEqual([["bankId", "kestrel-bank"]]);
  },
};

export const Searching: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("searchbox", { name: "Search banks" });

    // Capital letters and extra spaces make no difference.
    await userEvent.type(input, "  BANK ");
    const names = canvas.getAllByRole("button").map((tile) => tile.textContent);
    await expect(names).toEqual(["Alder Bank", "Harbour Bank", "Kestrel Bank"]);
    await expect(canvas.getByRole("heading")).toHaveTextContent("Matching banks");
    await expect(canvas.getByRole("status")).toHaveTextContent("3 banks found");

    await userEvent.clear(input);
    await expect(canvas.getAllByRole("button")).toHaveLength(6);
    await expect(canvas.getByRole("status")).toBeEmptyDOMElement();

    await userEvent.type(input, "harb");
    await expect(canvas.getAllByRole("button")).toHaveLength(1);
    await expect(canvas.getByRole("status")).toHaveTextContent("1 bank found");

    // Enter must not choose a bank for them.
    await userEvent.keyboard("{Enter}");
    await expect(args.onChoose).not.toHaveBeenCalled();
  },
};

export const NoBanksFound: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "Kestral");
    await expect(canvas.queryByRole("button")).toBeNull();

    const message = canvas.getByRole("status");
    await expect(message).toHaveTextContent(
      "We can't find that bank. Check the spelling and try again.",
    );
    // Big enough to read, so it is not only there for screen readers.
    await expect(message.offsetHeight).toBeGreaterThan(20);
  },
};

// The narrowest phone we support: 320px, less the page margins.
export const NarrowPhone: Story = {
  render: (args) => (
    <div style={{ width: "272px" }}>
      <BankSearch {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const lefts = canvas.getAllByRole("button").map((tile) => tile.getBoundingClientRect().left);
    await expect(new Set(lefts).size).toBe(1);
  },
};

// Takes up the same space as the real list, so nothing jumps when it arrives.
export const Loading: Story = {
  render: () => (
    <div style={{ maxWidth: "342px" }}>
      <BankSearchLoading />
    </div>
  ),
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Loading banks");
    await expect(status.querySelector("span")!.getAnimations()).toHaveLength(1);
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};
