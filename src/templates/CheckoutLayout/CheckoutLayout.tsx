import type { ReactNode } from "react";
import { type Order, OrderPhoto } from "@/blocks/OrderPhoto/OrderPhoto";
import type { Product } from "@/config/products";
import styles from "./CheckoutLayout.module.scss";

type CheckoutLayoutProps = {
  product: Product;
  light: "on" | "dim" | "off";
  order?: Order;
  // For a step with a lot to read. It leaves out the photo on a phone, and the
  // panel behind the step.
  plain?: boolean;
  // The current step.
  children: ReactNode;
};

// Every step of the checkout uses this. On a phone the step slides over the
// bottom of the photo. On a laptop they sit side by side.
export function CheckoutLayout({ children, plain = false, ...photo }: CheckoutLayoutProps) {
  const hasSheet = photo.order && !plain;

  return (
    <div className={`${styles.layout} ${plain ? styles.plain : ""}`}>
      <OrderPhoto {...photo} />
      <main className={styles.step}>
        <div className={`${styles.content} ${hasSheet ? styles.sheet : ""}`}>{children}</div>
      </main>
    </div>
  );
}
