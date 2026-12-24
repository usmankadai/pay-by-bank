import { PaymentTable } from "@/blocks/PaymentTable/PaymentTable";
import { ButtonLink } from "@/components/Button/ButtonLink";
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

export function ShopPaymentsScreen({ payments, filter, now, mode }: ShopPaymentsScreenProps) {
  const shown = filterPayments(payments, filter);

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
          <p className={styles.summary}>
            {summary(filterPayments(payments, "attention").length)}
          </p>
          <PaymentFilters current={filter} />
          <div className={styles.payments}>
            {shown.length > 0 ? (
              <PaymentTable payments={shown} now={now} />
            ) : (
              <p className={styles.nothing}>{nothingFound[filter]}</p>
            )}
          </div>
        </>
      )}
    </ShopLayout>
  );
}
