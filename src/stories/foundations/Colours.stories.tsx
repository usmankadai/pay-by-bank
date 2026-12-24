import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import styles from "./Colours.module.scss";
import { findHexColours } from "./findHexColours";

const statuses = [
  { name: "paid", meaning: "The shop has the money." },
  { name: "pending", meaning: "The customer approved it and the bank is sending it." },
  { name: "declined", meaning: "The payment failed. No money has left the account." },
  { name: "cancelled", meaning: "The customer said no. No money has left the account." },
  { name: "expired", meaning: "The customer ran out of time to approve it." },
  { name: "checking", meaning: "We do not know yet, so we never call it failed." },
];

const textColours = [
  { token: "--text", use: "Headings and main text" },
  { token: "--text-soft", use: "Supporting text" },
  { token: "--text-muted", use: "Small labels and hints" },
  { token: "--link", use: "Links" },
];

// Which text colours appear on each gradient.
const gradients = [
  {
    token: "--card",
    text: [
      ...textColours.map(({ token }) => token),
      ...statuses.map(({ name }) => `--status-${name}-text`),
    ],
  },
  { token: "--sheet", text: textColours.map(({ token }) => token) },
  { token: "--primary", text: ["--primary-text"] },
  { token: "--secondary", text: ["--text"] },
  { token: "--selected", text: ["--selected-text"] },
  { token: "--shop-glow", text: ["--text", "--text-soft", "--text-muted"] },
];

// Reads the solid colours out of a gradient token.
function readColours(token: string): string[] {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token);
  const colours = findHexColours(value);

  // Without this, a new colour format would leave nothing to check and still pass.
  if (colours.length === 0) throw new Error(`No hex colours found in ${token}: "${value}"`);

  return colours;
}

function StatusColours() {
  return (
    <main className={styles.page}>
      <h1>Status colours</h1>
      <p>Colour only supports the message. The words always say the same thing.</p>
      <ul className={styles.list}>
        {statuses.map(({ name, meaning }) => (
          <li key={name} className={styles.card}>
            <span className={styles.badge} style={{ background: `var(--status-${name})` }}>
              {name}
            </span>
            <span className={styles.statusText} style={{ color: `var(--status-${name}-text)` }}>
              {meaning}
            </span>
            <code className={styles.token}>--status-{name}</code>
            <code className={styles.token}>--status-{name}-text</code>
          </li>
        ))}
      </ul>
    </main>
  );
}

function TextColours() {
  return (
    <main className={styles.page}>
      <h1>Text colours</h1>
      <p>Each one is shown on the page background and on a card.</p>
      <ul className={styles.list}>
        {textColours.map(({ token, use }) => (
          <li key={token}>
            <p style={{ color: `var(${token})` }}>{use}</p>
            <div className={styles.card}>
              <span style={{ color: `var(${token})` }}>{use}</span>
              <code className={styles.token}>{token}</code>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

// The accessibility checker skips text on gradients, because it cannot tell which
// colour is behind each letter. So we show the text on each end of the gradient
// as a solid colour, which it can check.
function GradientContrast() {
  return (
    <main className={styles.page}>
      <h1>Text on gradients</h1>
      <p>Each text colour is shown on the solid colours that make up the gradient.</p>
      <ul className={styles.list}>
        {gradients.flatMap(({ token, text }) =>
          readColours(token).map((background) => (
            <li key={token + background} className={styles.card} style={{ background }}>
              {text.map((textToken) => (
                <span key={textToken} style={{ color: `var(${textToken})` }}>
                  {textToken} on {token} {background}
                </span>
              ))}
            </li>
          )),
        )}
      </ul>
    </main>
  );
}

const meta = {
  title: "Foundations/Colours",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Status: Story = { render: () => <StatusColours /> };

export const Text: Story = { render: () => <TextColours /> };

export const OnGradients: Story = { render: () => <GradientContrast /> };
