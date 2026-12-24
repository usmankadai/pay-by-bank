import Link from "next/link";
import { BankIcon } from "@/components/BankIcon/BankIcon";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { bankIcon } from "@/config/bankIcon";
import { formatPence } from "@/payments/money";
import type { ResultStatus } from "@/payments/status";
import { formatStarted } from "@/shop/formatStarted";
import type { ShopPayment } from "@/shop/shopPayments";
import styles from "./PaymentTable.module.scss";

// "urgent" is for when shipping, or not shipping, depends on it.
const whatToDo: Record<ResultStatus, { words: string; urgent: boolean }> = {
  pending: { words: "Don't ship yet", urgent: true },
  checking: { words: "Don't ship yet", urgent: true },
  paid: { words: "Ready to ship", urgent: true },
  declined: { words: "Nothing. Customer can retry", urgent: false },
  expired: { words: "Nothing. Customer can retry", urgent: false },
  cancelled: { words: "Nothing. Order was dropped", urgent: false },
};

type PaymentTableProps = {
  payments: ShopPayment[];
  // Decides which payments were made today.
  now: Date;
};

// On a phone each row becomes a small block. Some browsers then stop treating it
// as a table, so the roles say what every part is.
export function PaymentTable({ payments, now }: PaymentTableProps) {
  return (
    <table role="table" aria-label="Payments" className={styles.table}>
      <thead role="rowgroup" className={styles.head}>
        <tr role="row">
          <th role="columnheader">Reference</th>
          <th role="columnheader" className={styles.amount}>
            Amount
          </th>
          <th role="columnheader">Bank</th>
          <th role="columnheader">Started</th>
          <th role="columnheader">Status</th>
          <th role="columnheader">What to do</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {payments.map(({ id, reference, amountPence, bank, startedAt, status }) => (
          <tr key={id} role="row" className={styles.row}>
            <th role="rowheader" scope="row" className={styles.reference}>
              <Link href={`/shop/payments/${id}`}>{reference}</Link>
            </th>
            <td role="cell" className={styles.amount}>
              {formatPence(amountPence)}
            </td>
            <td role="cell">
              <span className={styles.bank}>
                <BankIcon icon={bankIcon(bank.id)} size="small" />
                {bank.name}
              </span>
            </td>
            <td role="cell" className={styles.started}>
              <time dateTime={startedAt}>{formatStarted(startedAt, now)}</time>
            </td>
            <td role="cell">
              <StatusBadge status={status} />
            </td>
            <td role="cell" className={whatToDo[status].urgent ? styles.urgent : styles.todo}>
              {whatToDo[status].words}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
