import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { BackLink } from "@/components/BackLink/BackLink";
import { BankTile } from "@/components/BankTile/BankTile";
import { Button } from "@/components/Button/Button";
import { demoBanks } from "@/config/demoBanks";
import styles from "./Foundations.module.scss";
import { describeSize } from "./readToken";

const spaces = [
  { token: "--space-xs", use: "Between a label and its note" },
  { token: "--space-s", use: "Under a small heading" },
  { token: "--space-m", use: "Between two buttons" },
  { token: "--space-l", use: "Between the parts of a step" },
  { token: "--space-xl", use: "Around the edge of the page" },
];

const corners = [
  { token: "--radius-button", use: "Buttons and bank tiles" },
  { token: "--radius-card", use: "Cards" },
  { token: "--radius-sheet", use: "The panel that slides over the photo" },
];

function Spaces() {
  return (
    <main className={styles.page}>
      <h1>Spacing</h1>
      <p>The closer two things are, the more they belong together.</p>
      <ul className={styles.rows}>
        {spaces.map(({ token, use }) => (
          <li key={token}>
            <span className={styles.bar} style={{ width: `var(${token})` }} />
            <span>{use}</span>
            <code>
              {token}: {describeSize(token)}
            </code>
          </li>
        ))}
      </ul>
    </main>
  );
}

function Corners() {
  return (
    <main className={styles.page}>
      <h1>Corners</h1>
      <p>The larger the shape, the rounder its corners.</p>
      <ul className={styles.rows}>
        {corners.map(({ token, use }) => (
          <li key={token}>
            <span className={styles.corner} style={{ borderRadius: `var(${token})` }} />
            <span>{use}</span>
            <code>
              {token}: {describeSize(token)}
            </code>
          </li>
        ))}
      </ul>
    </main>
  );
}

function TapSizes() {
  return (
    <main className={styles.page}>
      <h1>Sizes to tap</h1>
      <p>
        Buttons are at least 54px tall, and every other control is at least 44px. These are the real
        components, and a test measures them.
      </p>
      <div className={styles.controls}>
        <Button>Pay by bank</Button>
        <Button variant="secondary">Use a different bank</Button>
        <BankTile bank={demoBanks[0]!} />
        <BackLink href="/" label="Change bank" />
      </div>
    </main>
  );
}

const meta = {
  title: "Foundations/Spacing",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Gaps: Story = { render: () => <Spaces /> };

export const RoundedCorners: Story = { render: () => <Corners /> };

export const SizesToTap: Story = {
  render: () => <TapSizes />,
  play: async ({ canvas }) => {
    const height = (element: HTMLElement) => element.getBoundingClientRect().height;

    for (const name of ["Pay by bank", "Use a different bank"]) {
      await expect(height(canvas.getByRole("button", { name }))).toBeGreaterThanOrEqual(54);
    }
    const others = [
      canvas.getByRole("button", { name: demoBanks[0]!.name }),
      canvas.getByRole("link", { name: "Change bank" }),
    ];
    for (const control of others) await expect(height(control)).toBeGreaterThanOrEqual(44);
  },
};
