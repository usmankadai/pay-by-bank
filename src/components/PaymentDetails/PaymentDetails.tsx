import { formatPence } from "@/payments/money";
import { DetailList } from "./DetailList";
import styles from "./PaymentDetails.module.scss";

type PaymentDetailsProps = {
  payee: string;
  amountPence: number;
  bankName: string;
  reference: string;
};

export function PaymentDetails({ payee, amountPence, bankName, reference }: PaymentDetailsProps) {
  return (
    <div className={styles.details}>
      <DetailList
        rows={[
          ["To", payee],
          ["Amount", formatPence(amountPence)],
          ["From", bankName],
          ["Reference", reference],
        ]}
      />
    </div>
  );
}
