import { Button } from "@/components/Button/Button";
import { ButtonLink } from "@/components/Button/ButtonLink";
import { CheckAgain } from "@/components/CheckAgain/CheckAgain";
import { DemoNotice } from "@/components/DemoNotice/DemoNotice";
import { HelpLine } from "@/components/HelpLine/HelpLine";
import { PaymentDetails } from "@/components/PaymentDetails/PaymentDetails";
import { ProgressSteps } from "@/components/ProgressSteps/ProgressSteps";
import { StatusIcon } from "@/components/StatusIcon/StatusIcon";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import type { Product } from "@/config/products";
import { shop } from "@/config/shop";
import type { Mode } from "@/payments/mode";
import { formatPence } from "@/payments/money";
import type { ResultStatus } from "@/payments/status";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import { resultContent } from "./resultContent";
import styles from "./ResultScreen.module.scss";

type ResultScreenProps = {
  product: Product;
  payment: { reference: string; amountPence: number; payee: string };
  status: ResultStatus;
  bankName: string;
  mode: Mode;
  onTryAgain: () => void | Promise<void>;
  onUseDifferentBank: () => void | Promise<void>;
  // Returns the time it was checked.
  onCheckAgain: () => Promise<string>;
  // Demo mode only. Otherwise a payment that stays pending would leave the
  // visitor with no way to try anything else.
  onStartOver?: () => void | Promise<void>;
  // The shop's page for this payment.
  shopUrl?: string;
};

// The first button's words when no money was taken and the customer can pay again.
const payAgainLabels = {
  declined: "Try again",
  cancelled: "Go back to payment",
  expired: "Start again",
};

export function ResultScreen({
  product,
  payment,
  status,
  bankName,
  mode,
  onTryAgain,
  onUseDifferentBank,
  onCheckAgain,
  onStartOver,
  shopUrl,
}: ResultScreenProps) {
  const amount = formatPence(payment.amountPence);
  const content = resultContent(status, { amountPence: payment.amountPence, bankName });
  const isWaiting = status === "pending" || status === "checking";

  return (
    <CheckoutLayout product={product} light={content.lamp} order={payment} variant="result">
      <div className={`${styles.result} ${styles[status]}`}>
        <div className={styles.top}>
          <span className={styles.icon}>
            <StatusIcon status={status} />
          </span>
          {/* A new key makes a new heading, so it takes the focus when the status changes. */}
          <StepHeading key={status} size="large">
            {content.heading}
          </StepHeading>
          {/* Read out by screen readers if it changes while the page is open. */}
          <p aria-live="polite" className={styles.keyLine}>
            {content.keyLine}
          </p>
        </div>

        <p className={styles.message}>{content.message}</p>

        {status === "pending" ? (
          <ProgressSteps
            steps={[
              { label: `You approved ${amount}`, note: "Done", state: "done" },
              { label: `${bankName} is sending it`, note: "Happening now", state: "current" },
              {
                label: `${shop.name} receives it`,
                note: "We'll confirm your order",
                state: "todo",
              },
            ]}
          />
        ) : (
          <PaymentDetails {...payment} bankName={bankName} />
        )}

        {status !== "paid" && status !== "cancelled" && (
          <HelpLine reference={payment.reference} />
        )}

        <div className={styles.actions}>
          {status === "paid" && <ButtonLink href="/">Back to the start</ButtonLink>}

          {isWaiting && <CheckAgain bankName={bankName} onCheck={onCheckAgain} />}

          {isWaiting && onStartOver && (
            <form action={onStartOver}>
              <Button type="submit" variant="secondary">
                Start the demo again
              </Button>
            </form>
          )}

          {status !== "paid" && !isWaiting && (
            <form>
              <Button type="submit" formAction={onTryAgain}>
                {payAgainLabels[status]}
              </Button>
              <Button type="submit" variant="secondary" formAction={onUseDifferentBank}>
                Use a different bank
              </Button>
            </form>
          )}

          <DemoNotice mode={mode} shopUrl={shopUrl} />
        </div>
      </div>
    </CheckoutLayout>
  );
}
