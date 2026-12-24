import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { demoBanks } from "@/config/demoBanks";
import { walnutDeskLamp } from "@/config/products";
import { DemoBankScreen } from "./DemoBankScreen";

const bankCalled = (name: string) => demoBanks.find((bank) => bank.name === name)!;

const meta = {
  title: "Screens/Demo bank",
  component: DemoBankScreen,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: {
    product: walnutDeskLamp,
    payment: { reference: "LH-204816", amountPence: 6400, payee: "Lumen House Ltd" },
    bank: bankCalled("Kestrel Bank"),
    answerUrl: "/demo-bank/123/answer",
  },
} satisfies Meta<typeof DemoBankScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveFocus();
    await expect(canvas.getByText("Test bank")).toBeVisible();
    await expect(canvas.getByText(/no real money moves/)).toBeVisible();

    const form = canvasElement.querySelector("form")!;
    await expect(form).toHaveAttribute("action", "/demo-bank/123/answer");
    await expect(form.method).toBe("post");

    // Press every button and collect what it would send, without leaving the page.
    const sent: unknown[] = [];
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      sent.push(new FormData(form, event.submitter).get("outcome"));
    });
    for (const button of canvas.getAllByRole("button")) await userEvent.click(button);
    await expect(sent).toEqual([
      "paid",
      "pending",
      "declined",
      "cancelled",
      "expired",
      "checking",
    ]);
  },
};

export const SmallPhone: Story = {
  globals: { viewport: { value: "smallPhone" } },
  args: {
    bank: { ...bankCalled("Beacon"), name: "The Royal Borough and County Building Society" },
  },
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};

export const Laptop: Story = { globals: { viewport: { value: "laptop" } } };
