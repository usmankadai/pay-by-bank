import type { ReactNode } from "react";
import { type Order, OrderPhoto } from "@/blocks/OrderPhoto/OrderPhoto";
import type { Product } from "@/config/products";
import styles from "./CheckoutLayout.module.scss";

type CheckoutLayoutProps = {
  product: Product;
  light: "on" | "dim" | "off";
  order?: Order;
  // "sheet" puts the step on a panel, over the photo on a phone.
  // "plain" has no panel, and no photo on a phone. For steps with a lot to read.
  // "full" is like plain, but the step fills all the space it is given.
  // "result" is like plain, but starts over the bottom of a small photo on a phone.
  variant?: "sheet" | "plain" | "full" | "result";
  // The current step.
  children: ReactNode;
};

// Every step of the checkout uses this. On a phone the step slides over the
// bottom of the photo. On a laptop they sit side by side.
export function CheckoutLayout({ children, variant = "sheet", ...photo }: CheckoutLayoutProps) {
  const hasPanel = photo.order && variant === "sheet";

  return (
    <div className={`${styles.layout} ${variant === "sheet" ? "" : styles[variant]}`}>
      <OrderPhoto {...photo} photoOnly={variant === "result"} />
      <main className={styles.step}>
        <div className={`${styles.content} ${hasPanel ? styles.panel : ""}`}>{children}</div>
      </main>
    </div>
  );
}
