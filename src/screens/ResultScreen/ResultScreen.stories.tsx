import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import { walnutDeskLamp } from "@/config/products";
import type { ResultStatus } from "@/payments/status";
import { ResultScreen } from "./ResultScreen";

const meta = {
  title: "Screens/Payment results",
  component: ResultScreen,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: {
    product: walnutDeskLamp,
    payment: { reference: "LH-204816", amountPence: 6400, payee: "Lumen House Ltd" },
    status: "paid",
    bankName: "Kestrel Bank",
    mode: "demo",
    onTryAgain: fn(),
    onUseDifferentBank: fn(),
    onCheckAgain: fn(async () => "14:32:05"),
    onStartOver: fn(),
  },
} satisfies Meta<typeof ResultScreen>;

export default meta;

type Story = StoryObj<typeof meta>;
type Play = NonNullable<Story["play"]>;

type Expected = {
  heading: string;
  keyLine: string;
  lamp: "on" | "dim" | "off";
  buttons: string[];
  help: boolean;
};

// Checks everything AGENTS.md says a result must show.
function shows({ heading, keyLine, lamp, buttons, help }: Expected): Play {
  return async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: heading })).toHaveFocus();
    await expect(canvas.getByText(keyLine)).toBeVisible();
    await expect(canvas.getByText(/no real money moves/)).toBeVisible();

    const actions = [...canvasElement.querySelectorAll("main button, main a:not([href^='tel:'])")];
    await expect(actions.map((action) => action.textContent)).toEqual(buttons);

    const helpLine = canvas.queryByText(/Need help/);
    await expect(helpLine !== null).toBe(help);
    if (helpLine) await expect(helpLine).toHaveTextContent("020 7946 0000 and quote LH-204816.");

    // "off" is always there, underneath the other two.
    const lit = [...canvasElement.querySelectorAll("header img")]
      .filter((image) => !image.className.includes("hidden"))
      .map((image) => decodeURIComponent(image.getAttribute("src")!).match(/lamp-(\w+)/)?.[1]);
    await expect(lit).toEqual(lamp === "off" ? ["off"] : ["off", lamp]);
  };
}

export const Paid: Story = {
  play: shows({
    heading: "Payment received",
    keyLine: "Lumen House has your £64.00.",
    lamp: "on",
    buttons: ["Back to the start"],
    help: false,
  }),
};

export const Pending: Story = {
  args: { status: "pending" },
  play: async (context) => {
    await shows({
      heading: "Waiting for your bank",
      keyLine: "Please don't pay again.",
      lamp: "dim",
      buttons: ["Check again", "Start the demo again"],
      help: true,
    })(context);

    const { canvas, userEvent, args } = context;
    await expect(canvas.getAllByRole("listitem").map((step) => step.textContent)).toEqual([
      "You approved £64.00Done",
      "Kestrel Bank is sending itHappening now",
      "Lumen House receives itWe'll confirm your order",
    ]);
    await userEvent.click(canvas.getByRole("button", { name: "Start the demo again" }));
    await expect(args.onStartOver).toHaveBeenCalledTimes(1);
  },
};

export const StillChecking: Story = {
  args: { status: "checking" },
  play: shows({
    heading: "We're still checking",
    keyLine: "Please don't pay again yet.",
    lamp: "dim",
    buttons: ["Check again", "Start the demo again"],
    help: true,
  }),
};

export const Declined: Story = {
  args: { status: "declined" },
  play: async (context) => {
    await shows({
      heading: "Payment declined",
      keyLine: "No money has left your account.",
      lamp: "off",
      buttons: ["Try again", "Use a different bank"],
      help: true,
    })(context);

    const { canvas, userEvent, args } = context;
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(args.onTryAgain).toHaveBeenCalledTimes(1);
    await expect(args.onUseDifferentBank).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Use a different bank" }));
    await expect(args.onUseDifferentBank).toHaveBeenCalledTimes(1);
  },
};

export const Cancelled: Story = {
  args: { status: "cancelled" },
  play: shows({
    heading: "Payment cancelled",
    keyLine: "No money has left your account.",
    lamp: "off",
    buttons: ["Go back to payment", "Use a different bank"],
    help: false,
  }),
};

export const TimedOut: Story = {
  args: { status: "expired" },
  play: shows({
    heading: "Time ran out",
    keyLine: "No money has left your account.",
    lamp: "off",
    buttons: ["Start again", "Use a different bank"],
    help: true,
  }),
};

// The bank confirms the payment while the customer has the page open.
export const NewsArrives: Story = {
  args: { status: "pending" },
  render: function NewsArrives(args) {
    const [status, setStatus] = useState<ResultStatus>(args.status);
    const checkAgain = async () => {
      setStatus("paid");
      return "14:32:05";
    };
    return <ResultScreen {...args} status={status} onCheckAgain={checkAgain} />;
  },
  play: async ({ canvas, userEvent }) => {
    const keyLine = canvas.getByText("Please don't pay again.");
    await userEvent.click(canvas.getByRole("button", { name: "Check again" }));

    // The button they pressed has gone, so the focus moves to the new heading.
    await waitFor(() =>
      expect(canvas.getByRole("heading", { name: "Payment received" })).toHaveFocus(),
    );
    // Screen readers only announce a change to words that were already there.
    await expect(keyLine).toHaveAttribute("aria-live", "polite");
    await expect(keyLine).toHaveTextContent("Lumen House has your £64.00.");
  },
};

export const Laptop: Story = { globals: { viewport: { value: "laptop" } } };

export const LaptopPending: Story = {
  args: { status: "pending" },
  globals: { viewport: { value: "laptop" } },
};

export const LongBankName: Story = {
  args: { status: "checking", bankName: "The Royal Borough and County Building Society" },
  globals: { viewport: { value: "smallPhone" } },
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};
