import { Button } from "@/components/Button/Button";
import type { Product } from "@/config/products";
import { shop } from "@/config/shop";
import { formatPence } from "@/payments/money";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import styles from "./ProductScreen.module.scss";

type ProductScreenProps = {
  product: Product;
  // The ID the payment will have if the customer presses "Pay by bank".
  paymentId: string;
  onPay: (form: FormData) => void | Promise<void>;
};

export function ProductScreen({ product, paymentId, onPay }: ProductScreenProps) {
  return (
    <CheckoutLayout product={product} light="on">
      <h1 className={styles.name}>{product.name}</h1>
      <p className={styles.price}>
        <span className={styles.amount}>{formatPence(product.pricePence)}</span>{" "}
        <span className={styles.delivery}>{shop.delivery}</span>
      </p>
      <p className={styles.description}>{product.description}</p>

      <form action={onPay} className={styles.pay}>
        <input type="hidden" name="paymentId" value={paymentId} />
        <Button type="submit">Pay by bank</Button>
        <p className={styles.notice}>
          This is a demo. The shop is made up, and no real money moves.
        </p>
      </form>
    </CheckoutLayout>
  );
}
