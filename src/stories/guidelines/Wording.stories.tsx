import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { expect } from "storybook/test";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { StatusIcon } from "@/components/StatusIcon/StatusIcon";
import type { ResultStatus } from "@/payments/status";
import { resultContent } from "@/screens/ResultScreen/resultContent";
import styles from "./Wording.module.scss";

// The words the checkout really uses, so this guide cannot fall out of date.
const words = (status: ResultStatus) =>
  resultContent(status, { amountPence: 6400, bankName: "Kestrel Bank" });

const headingAndKeyLine = (status: ResultStatus) =>
  `${words(status).heading}. ${words(status).keyLine}`;

const rules = [
  {
    rule: "Say what happened to the money first",
    why: "When a payment goes wrong, people have one question: where is my money? I answer it straight under the heading, before any reason or next step.",
    say: headingAndKeyLine("declined"),
    avoid: "Oops! Something went wrong. Please try again.",
  },
  {
    rule: "Never say failed unless you know",
    why: "Losing the connection is not the same as the bank saying no. The money may already have gone. If I call it failed, the customer pays again and is charged twice.",
    say: words("checking").message,
    avoid: "Payment failed. We couldn't connect to your bank.",
  },
  {
    rule: "Never say paid until the money has arrived",
    why: "Yapily's COMPLETED status means the bank accepted the payment, not that the shop has the money. In rare cases it can still fail. Until I know the money has arrived, the customer is waiting.",
    say: headingAndKeyLine("pending"),
    avoid: "Payment complete! Your lamp is on its way.",
  },
  {
    rule: "Say whether it is safe to pay again",
    why: "Someone who is unsure will often press the button again. If the first payment could still go through, I ask them not to. If no money was taken, I offer to try again.",
    say: headingAndKeyLine("checking"),
    avoid: "Your payment is taking longer than usual.",
  },
  {
    rule: "Do not state a guess as a fact, or blame the customer",
    why: "Banks often do not say why they declined a payment. I say that I do not know, then give the usual causes. Being wrong about someone's money is worse than being vague.",
    say: words("declined").message,
    avoid: "You don't have enough money in your account.",
  },
  {
    rule: "Only promise what really happens",
    why: "This demo sends no emails and counts no minutes, so it must not say that it does. One broken promise makes people doubt everything else on the page.",
    say: "You can come back to this page any time to check.",
    avoid: "We'll email you within 10 minutes.",
  },
  {
    rule: "Make each button say what it does",
    why: "People read buttons before they read paragraphs. The words on the button should make sense without the rest of the page.",
    say: "Use a different bank",
    avoid: "OK",
  },
];

const plainWords = [
  { say: "Approve", avoid: "Authorise, authenticate" },
  { say: "Your bank", avoid: "Institution, provider, ASPSP" },
  { say: "Payment", avoid: "Transaction, transfer request" },
  { say: "Time ran out", avoid: "Session expired, timeout" },
  { say: "Payment declined", avoid: "Error, rejected, RJCT" },
];

const results: { status: ResultStatus; know: string; payAgain: string }[] = [
  { status: "paid", know: "The money has arrived.", payAgain: "Not needed" },
  { status: "pending", know: "They approved it. The money has not arrived yet.", payAgain: "No" },
  { status: "checking", know: "Nothing for certain.", payAgain: "No" },
  { status: "declined", know: "The bank said no.", payAgain: "Yes" },
  { status: "cancelled", know: "The customer said no.", payAgain: "Yes" },
  { status: "expired", know: "Nobody approved it in time.", payAgain: "Yes" },
];

function Rules() {
  return (
    <main className={styles.page}>
      <h1>How I word payment messages</h1>
      <p className={styles.intro}>
        Most payment pages are written for the moment everything works. I wrote these rules for the
        moments when it does not, because that is when people read every word.
      </p>

      <ol role="list" className={styles.rules}>
        {rules.map(({ rule, why, say, avoid }) => (
          <li key={rule}>
            <h2>{rule}</h2>
            <p>{why}</p>
            <dl>
              <div className={styles.say}>
                <dt>
                  <span className={styles.icon}>
                    <StatusIcon status="paid" ring />
                  </span>
                  Say
                </dt>
                <dd>{say}</dd>
              </div>
              <div className={styles.avoid}>
                <dt>
                  <span className={styles.icon}>
                    <StatusIcon status="declined" ring />
                  </span>
                  Avoid
                </dt>
                <dd>{avoid}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>

      <h2>Use the words people use</h2>
      <Table
        label="Plain words"
        headings={["Say", "Avoid"]}
        rows={plainWords.map(({ say, avoid }) => [say, avoid])}
      />
    </main>
  );
}

function Results() {
  return (
    <main className={styles.page}>
      <h1>What each result says</h1>
      <p className={styles.intro}>
        I start from what we know, and the words follow from that. The lamp, the icon and the colour
        only support them. Someone who sees none of those still gets the whole message.
      </p>
      <Table
        label="The six results"
        headings={["Status", "What we know", "Heading", "Key line", "Lamp", "Can they pay again?"]}
        rows={results.map(({ status, know, payAgain }) => [
          <StatusBadge key={status} status={status} />,
          know,
          words(status).heading,
          words(status).keyLine,
          { on: "Lit", dim: "Dim", off: "Off" }[words(status).lamp],
          payAgain,
        ])}
      />
    </main>
  );
}

type TableProps = { label: string; headings: string[]; rows: ReactNode[][] };

// Scrolls sideways on a phone. tabIndex lets people scroll it with the keyboard.
function Table({ label, headings, rows }: TableProps) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className={styles.scroll}>
      <table>
        <thead>
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, row) => (
            <tr key={row}>
              {cells.map((cell, column) => (
                <td key={column}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const meta = {
  title: "Guidelines/Wording",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const PaymentMessages: Story = {
  render: () => <Rules />,
  play: async ({ canvas }) => {
    // The two rules AGENTS.md asks for by name.
    await expect(
      canvas.getByRole("heading", { name: "Say what happened to the money first" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: "Never say failed unless you know" }),
    ).toBeVisible();
  },
};

export const TheSixResults: Story = {
  render: () => <Results />,
  play: async ({ canvas }) => {
    // One row for the headings, and one for each result.
    await expect(canvas.getAllByRole("row")).toHaveLength(7);
  },
};

export const OnASmallPhone: Story = {
  globals: { viewport: { value: "smallPhone" } },
  render: () => <Rules />,
  play: async () => {
    const page = document.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};
