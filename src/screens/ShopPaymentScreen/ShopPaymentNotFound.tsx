import { ButtonLink } from "@/components/Button/ButtonLink";
import type { Mode } from "@/payments/mode";
import { ShopLayout } from "@/templates/ShopLayout/ShopLayout";
import styles from "./ShopPaymentScreen.module.scss";

export function ShopPaymentNotFound({ mode }: { mode: Mode }) {
  return (
    <ShopLayout mode={mode}>
      <div className={styles.notFound}>
        <h1>We can&apos;t find that payment</h1>
        <p>You can only see payments you made in this browser, in the last 30 days.</p>
        <ButtonLink href="/shop/payments">Back to payments</ButtonLink>
      </div>
    </ShopLayout>
  );
}
