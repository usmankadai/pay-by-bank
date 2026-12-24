import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { BankSearch } from "@/components/BankSearch/BankSearch";
import { BankSearchLoading } from "@/components/BankSearch/BankSearchLoading";
import { demoBanks } from "@/config/demoBanks";
import { plainBankIcon } from "@/config/plainBankIcon";
import { walnutDeskLamp } from "@/config/products";
import { BanksUnavailable } from "./BanksUnavailable";
import { ChooseBankScreen } from "./ChooseBankScreen";

const meta = {
  title: "Screens/Choose your bank",
  component: ChooseBankScreen,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: {
    product: walnutDeskLamp,
    order: { reference: "LH-204816", amountPence: 6400 },
    mode: "demo",
    children: <BankSearch banks={demoBanks} onChoose={fn()} />,
  },
} satisfies Meta<typeof ChooseBankScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveFocus();
    await expect(canvas.getByText("Order LH-204816")).toBeVisible();
    await expect(canvas.getAllByRole("button")).toHaveLength(6);
    await expect(canvas.getByText(/no real money moves/)).toBeVisible();
  },
};

export const SmallPhone: Story = {
  globals: { viewport: { value: "smallPhone" } },
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};

export const Laptop: Story = { globals: { viewport: { value: "laptop" } } };

// Banks from Yapily all share one plain icon.
export const SandboxBanks: Story = {
  args: {
    mode: "sandbox",
    children: (
      <BankSearch
        banks={["Modelo Sandbox", "Yapily Mock"].map((name) => ({
          id: name,
          name,
          icon: plainBankIcon,
        }))}
        onChoose={fn()}
      />
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
    await expect(canvas.getByText(/using Yapily's sandbox/)).toBeVisible();
  },
};

export const Loading: Story = { args: { children: <BankSearchLoading /> } };

// What to say when Yapily cannot be reached. The money comes first.
export const Unavailable: Story = {
  args: { children: <BanksUnavailable /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("You haven't paid anything.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Try again" })).toBeVisible();
    await expect(canvas.queryByRole("searchbox")).toBeNull();
  },
};
