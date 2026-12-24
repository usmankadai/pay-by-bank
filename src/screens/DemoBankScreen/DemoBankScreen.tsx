import type { CSSProperties } from "react";
import { BankIcon } from "@/components/BankIcon/BankIcon";
import { DemoNotice } from "@/components/DemoNotice/DemoNotice";
import { StatusIcon } from "@/components/StatusIcon/StatusIcon";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import type { Product } from "@/config/products";
import type { Bank } from "@/payments/bank";
import { formatPence } from "@/payments/money";
import type { ResultStatus } from "@/payments/status";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import styles from "./DemoBankScreen.module.scss";

const problems: { outcome: ResultStatus; label: string; note: string }[] = [
  { outcome: "pending", label: "Keep it pending", note: "Approved, but not confirmed yet" },
  { outcome: "declined", label: "Decline it", note: "The bank says no" },
  { outcome: "cancelled", label: "Cancel", note: "The customer changes their mind" },
  { outcome: "expired", label: "Let it time out", note: "Nobody approves it in time" },
  {
    outcome: "checking",
    label: "Lose the connection",
    note: "We can't get an answer from the bank",
  },
];

type DemoBankScreenProps = {
  product: Product;
  payment: { reference: string; amountPence: number; payee: string };
  bank: Bank;
  // Where the form is sent. It holds one field, "outcome".
  answerUrl: string;
};

export function DemoBankScreen({ product, payment, bank, answerUrl }: DemoBankScreenProps) {
  const bankColours = { "--bank-from": bank.icon.from, "--bank-to": bank.icon.to };

  return (
    <CheckoutLayout product={product} light="on" order={payment} variant="full">
      {/* The bank is a different website, so it is always light, even when ours is dark. */}
      <div data-theme="light" className={styles.bank} style={bankColours as CSSProperties}>
        <div className={styles.top}>
          <BankIcon icon={bank.icon} />
          <span className={styles.name}>{bank.name}</span>
          <span className={styles.test}>Test bank</span>
        </div>

        <form method="post" action={answerUrl}>
          <div className={styles.approve}>
            <StepHeading>Approve this payment?</StepHeading>
            <p className={styles.payment}>
              <span className={styles.amount}>{formatPence(payment.amountPence)}</span>{" "}
              <span className={styles.payee}>
                {payment.payee} <span>{payment.reference}</span>
              </span>
            </p>
            <button type="submit" name="outcome" value="paid" className={styles.approveButton}>
              Approve payment
            </button>
          </div>

          <div className={styles.problems}>
            <h2>Or see what happens if things go wrong</h2>
            {problems.map(({ outcome, label, note }) => (
              <button
                key={outcome}
                type="submit"
                name="outcome"
                value={outcome}
                className={styles.problem}
              >
                <span className={styles.icon}>
                  <StatusIcon status={outcome} ring />
                </span>
                <span>
                  <span className={styles.label}>{label}</span>{" "}
                  <span className={styles.note}>{note}</span>
                </span>
              </button>
            ))}
          </div>
        </form>

        <div className={styles.notice}>
          <DemoNotice mode="demo" />
        </div>
      </div>
    </CheckoutLayout>
  );
}
