import type { ReactNode } from "react";
import type { Order } from "@/blocks/OrderPhoto/OrderPhoto";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import type { Product } from "@/config/products";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import styles from "./ChooseBankScreen.module.scss";

type ChooseBankScreenProps = {
  product: Product;
  order: Order;
  // The banks, or what to show while they load or cannot be reached.
  children: ReactNode;
};

export function ChooseBankScreen({ product, order, children }: ChooseBankScreenProps) {
  return (
    <CheckoutLayout product={product} light="on" order={order}>
      <StepHeading>Choose your bank</StepHeading>
      <div className={styles.banks}>{children}</div>
      <p className={styles.notice}>
        Demo checkout. The shop and banks are made up, and no real money moves.
      </p>
    </CheckoutLayout>
  );
}
