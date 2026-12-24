import type { ReactNode } from "react";
import type { Order } from "@/blocks/OrderPhoto/OrderPhoto";
import { DemoNotice } from "@/components/DemoNotice/DemoNotice";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import type { Product } from "@/config/products";
import type { Mode } from "@/payments/mode";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import styles from "./ChooseBankScreen.module.scss";

type ChooseBankScreenProps = {
  product: Product;
  order: Order;
  mode: Mode;
  // The banks, or what to show while they load or cannot be reached.
  children: ReactNode;
};

export function ChooseBankScreen({ product, order, mode, children }: ChooseBankScreenProps) {
  return (
    <CheckoutLayout product={product} light="on" order={order}>
      <StepHeading>Choose your bank</StepHeading>
      <div className={styles.banks}>{children}</div>
      <div className={styles.notice}>
        <DemoNotice mode={mode} />
      </div>
    </CheckoutLayout>
  );
}
