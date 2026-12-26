import { PaymentTable } from "@/blocks/PaymentTable/PaymentTable";
import { Button } from "@/components/Button/Button";
import { ButtonLink } from "@/components/Button/ButtonLink";
import { LiveUpdates } from "@/components/LiveUpdates/LiveUpdates";
import { PaymentFilters } from "@/components/PaymentFilters/PaymentFilters";
import type { Mode } from "@/payments/mode";
import { type Filter, filterPayments, type ShopPayment } from "@/shop/shopPayments";
import { ShopLayout } from "@/templates/ShopLayout/ShopLayout";
import styles from "./ShopPaymentsScreen.module.scss";

type ShopPaymentsScreenProps = {
  // All of the visitor's payments. The filter is applied here.
  payments: ShopPayment[];
  filter: Filter;
  now: Date;
  mode: Mode;
  onCheck: () => Promise<void>;
  // Demo mode only: plays the part of the bank.
  onConfirm?: (paymentId: string) => Promise<void>;
};

function summary(waiting: number): string {
  if (waiting === 0) return "Every payment is settled.";
  if (waiting === 1) return "1 payment isn't settled yet. Wait before you ship it.";
  return `${waiting} payments aren't settled yet. Wait before you ship them.`;
}

const nothingFound: Record<Filter, string> = {
  all: "",
  attention: "No payments need your attention.",
  paid: "No payments are paid yet.",
  "not-paid": "Every payment is paid or on its way.",
};

export function ShopPaymentsScreen({
  payments,
  filter,
  now,
  mode,
  onCheck,
  onConfirm,
}: ShopPaymentsScreenProps) {
  const shown = filterPayments(payments, filter);
  const waiting = filterPayments(payments, "attention");
  const [newest] = waiting;

  return (
    <ShopLayout mode={mode}>
      <h1 className={styles.heading}>Payments</h1>

      {payments.length === 0 ? (
        <div className={styles.empty}>
          <p>
            No payments yet. Buy the lamp as a customer, then come back to see what the shop sees.
          </p>
          <ButtonLink href="/">Go to the lamp</ButtonLink>
        </div>
      ) : (
        <>
          {/* Read out by screen readers if it changes while the page is open. */}
          <p role="status" className={styles.summary}>
            {summary(waiting.length)}
          </p>
          <div className={styles.controls}>
            <PaymentFilters current={filter} />
            {newest && onConfirm && (
              <form action={onConfirm.bind(null, newest.id)}>
                <Button type="submit">Demo: bank confirms {newest.reference}</Button>
              </form>
            )}
          </div>
          <div className={styles.payments}>
            {shown.length > 0 ? (
              <PaymentTable payments={shown} now={now} />
            ) : (
              <p className={styles.nothing}>{nothingFound[filter]}</p>
            )}
          </div>
          {newest && <LiveUpdates onCheck={onCheck} />}
        </>
      )}
    </ShopLayout>
  );
}
