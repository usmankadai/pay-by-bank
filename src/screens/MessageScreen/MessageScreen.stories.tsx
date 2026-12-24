import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { MessageScreen } from "./MessageScreen";
import { OrderNotFound } from "./OrderNotFound";
import { PageNotFound } from "./PageNotFound";
import { UnexpectedError } from "./UnexpectedError";

const onTryAgain = fn();

const meta = {
  title: "Screens/When something goes wrong",
  component: MessageScreen,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: { heading: "", children: null },
} satisfies Meta<typeof MessageScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const UnexpectedErrorPhone: Story = {
  name: "Unexpected error",
  render: () => <UnexpectedError onTryAgain={onTryAgain} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveFocus();
    await expect(canvas.getByText(/please don't pay again yet/)).toBeVisible();
    // We do not know how the payment went, so we must not say that it failed.
    await expect(canvasElement).not.toHaveTextContent(/failed|declined|not been charged/i);

    onTryAgain.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(onTryAgain).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("link", { name: "Back to the start" })).toHaveAttribute(
      "href",
      "/",
    );
  },
};

export const UnexpectedErrorLaptop: Story = {
  name: "Unexpected error, laptop",
  globals: { viewport: { value: "laptop" } },
  render: () => <UnexpectedError onTryAgain={onTryAgain} />,
};

export const OrderNotFoundPhone: Story = {
  name: "Order not found",
  render: () => <OrderNotFound />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/please don't pay again/)).toBeVisible();
    await expect(canvas.getByRole("link", { name: "020 7946 0000" })).toHaveAttribute(
      "href",
      "tel:02079460000",
    );
    await expect(canvas.getByRole("link", { name: "Back to the start" })).toBeVisible();
  },
};

export const PageNotFoundPhone: Story = {
  name: "Page not found",
  render: () => <PageNotFound />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(
      "We can't find that page",
    );
    await expect(canvas.getByRole("link", { name: "Back to the start" })).toBeVisible();
  },
};
