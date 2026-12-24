import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import styles from "./Foundations.module.scss";
import { describeSize, readToken } from "./readToken";

const sizes = [
  { token: "--font-size-title", weight: 700, use: "How the payment went", sample: "Payment received" },
  { token: "--font-size-heading", weight: 700, use: "The heading of every other step", sample: "Choose your bank" },
  { token: "--font-size-large", weight: 600, use: "Buttons and smaller headings", sample: "Continue to Kestrel Bank" },
  { token: "--font-size-body", weight: 400, use: "Everything else", sample: "Your bank brings you back here." },
  { token: "--font-size-small", weight: 400, use: "Help and supporting text", sample: "Need help? Call 020 7946 0000" },
  { token: "--font-size-note", weight: 400, use: "The smallest text, such as the demo notice", sample: "No real money moves." },
];

const weights = [
  { weight: 400, use: "Reading text" },
  { weight: 500, use: "The lamp's name on the photo" },
  { weight: 600, use: "Labels, values and prices" },
  { weight: 700, use: "Headings and main buttons" },
];

function Sizes() {
  return (
    <main className={styles.page}>
      <h1>Text sizes</h1>
      <p>
        The font is Figtree. Sizes are in rem, so the text grows if the customer has chosen larger
        text in their browser. Prices are larger still, and each screen sets its own.
      </p>
      <ul className={styles.rows}>
        {sizes.map(({ token, weight, use, sample }) => (
          <li key={token}>
            <span data-token={token} style={{ fontSize: `var(${token})`, fontWeight: weight }}>
              {sample}
            </span>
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

function Weights() {
  return (
    <main className={styles.page}>
      <h1>Text weights</h1>
      <p>The design uses only these four. The font has more, but they would add nothing.</p>
      <ul className={styles.rows}>
        {weights.map(({ weight, use }) => (
          <li key={weight}>
            <span style={{ fontSize: "var(--font-size-heading)", fontWeight: weight }}>
              Lumen House
            </span>
            <span>{use}</span>
            <code>{weight}</code>
          </li>
        ))}
      </ul>
    </main>
  );
}

const meta = {
  title: "Foundations/Type",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const TextSizes: Story = {
  render: () => <Sizes />,
  play: async ({ canvasElement }) => {
    const samples = [...canvasElement.querySelectorAll<HTMLElement>("[data-token]")];
    const pixels = samples.map((sample) => parseFloat(getComputedStyle(sample).fontSize));
    // Largest first, with no two the same.
    await expect(pixels).toEqual([...new Set(pixels)].sort((a, b) => b - a));
    // Nothing on the site is smaller than this.
    await expect(Math.min(...pixels)).toBeGreaterThanOrEqual(14);
    await expect(readToken("--font-size-body")).toBe("1rem");
  },
};

export const TextWeights: Story = {
  render: () => <Weights />,
  play: async () => {
    // Our font has to be there, or the browser would quietly show another one.
    const loaded = [...document.fonts].filter((font) => font.status === "loaded");
    await expect(loaded.length).toBeGreaterThan(0);
  },
};
