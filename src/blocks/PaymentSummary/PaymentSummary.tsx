import Image from "next/image";
import { DetailList } from "@/components/PaymentDetails/DetailList";
import type { Product } from "@/config/products";
import { shop } from "@/config/shop";
import { formatPence } from "@/payments/money";
import styles from "./PaymentSummary.module.scss";

type PaymentSummaryProps = {
  product: Product;
  amountPence: number;
  payee: string;
  bankName: string;
  reference: string;
};

// Everything the customer is about to agree to, in one place.
export function PaymentSummary({
  product,
  amountPence,
  payee,
  bankName,
  reference,
}: PaymentSummaryProps) {
  return (
    <div className={styles.card}>
      <div className={styles.product}>
        <div className={styles.photo}>
          {/* The name is written beside it, so the photo needs no description. */}
          <Image src={product.images.on} alt="" fill sizes="92px" />
        </div>
        <p className={styles.words}>
          <span className={styles.name}>{product.name}</span>{" "}
          <span className={styles.amount}>{formatPence(amountPence)}</span>
        </p>
      </div>

      <DetailList
        rows={[
          ["To", payee],
          ["Account", `${shop.account.sortCode}, ${shop.account.number}`],
          ["From", bankName],
          ["Reference", reference],
        ]}
      />
    </div>
  );
}
