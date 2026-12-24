import type { ReactNode } from "react";
import { type Order, OrderPhoto } from "@/blocks/OrderPhoto/OrderPhoto";
import type { Product } from "@/config/products";
import styles from "./CheckoutLayout.module.scss";

type CheckoutLayoutProps = {
  product: Product;
  light: "on" | "dim" | "off";
  order?: Order;
  // The current step.
  children: ReactNode;
};

// Every step of the checkout uses this. On a phone the step slides over the
// bottom of the photo. On a laptop they sit side by side.
export function CheckoutLayout({ children, ...photo }: CheckoutLayoutProps) {
  return (
    <div className={styles.layout}>
      <OrderPhoto {...photo} />
      <main className={styles.step}>
        <div className={`${styles.content} ${photo.order ? styles.sheet : ""}`}>{children}</div>
      </main>
    </div>
  );
}
