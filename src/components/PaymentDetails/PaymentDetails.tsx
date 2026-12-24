import { formatPence } from "@/payments/money";
import styles from "./PaymentDetails.module.scss";

type PaymentDetailsProps = {
  payee: string;
  amountPence: number;
  bankName: string;
  reference: string;
};

export function PaymentDetails({ payee, amountPence, bankName, reference }: PaymentDetailsProps) {
  return (
    <dl className={styles.details}>
      <dt>To</dt>
      <dd>{payee}</dd>
      <dt>Amount</dt>
      <dd>{formatPence(amountPence)}</dd>
      <dt>From</dt>
      <dd>{bankName}</dd>
      <dt>Reference</dt>
      <dd>{reference}</dd>
    </dl>
  );
}
