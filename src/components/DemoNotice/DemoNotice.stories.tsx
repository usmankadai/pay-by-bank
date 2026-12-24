import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DemoNotice } from "./DemoNotice";

const meta = {
  title: "Components/DemoNotice",
  component: DemoNotice,
} satisfies Meta<typeof DemoNotice>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
