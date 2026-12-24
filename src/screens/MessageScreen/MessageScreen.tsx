import type { ReactNode } from "react";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import { walnutDeskLamp } from "@/config/products";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import styles from "./MessageScreen.module.scss";

type MessageScreenProps = {
  heading: string;
  // The message, then one or two buttons.
  children: ReactNode;
};

// For when there is no order to show. The lamp is dim, as it is whenever we do
// not know how a payment went.
export function MessageScreen({ heading, children }: MessageScreenProps) {
  return (
    <CheckoutLayout product={walnutDeskLamp} light="dim">
      <StepHeading>{heading}</StepHeading>
      <div className={styles.message}>{children}</div>
    </CheckoutLayout>
  );
}
