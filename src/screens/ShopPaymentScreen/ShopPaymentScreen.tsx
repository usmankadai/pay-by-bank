import Link from "next/link";
import { Button } from "@/components/Button/Button";
import { LampPhoto } from "@/components/LampPhoto/LampPhoto";
import { LiveUpdates } from "@/components/LiveUpdates/LiveUpdates";
import { PhoneFrame } from "@/components/PhoneFrame/PhoneFrame";
import { ProgressSteps } from "@/components/ProgressSteps/ProgressSteps";
import { ShopStatus } from "@/components/ShopStatus/ShopStatus";
import type { Product } from "@/config/products";
import type { Mode } from "@/payments/mode";
import { formatPence } from "@/payments/money";
import { resultContent } from "@/screens/ResultScreen/resultContent";
import { paymentSteps } from "@/shop/paymentSteps";
import { isWaiting, type ShopPayment } from "@/shop/shopPayments";
import { ShopLayout } from "@/templates/ShopLayout/ShopLayout";
import styles from "./ShopPaymentScreen.module.scss";

type ShopPaymentScreenProps = {
  product: Product;
  payment: ShopPayment;
  // The customer's own page for this payment.
  customerUrl: string;
  now: Date;
  mode: Mode;
  onCheck: () => Promise<void>;
  // Demo mode only: plays the part of the bank.
  onConfirm?: () => Promise<void>;
};

export function ShopPaymentScreen({
  product,
  payment,
  customerUrl,
  now,
  mode,
  onCheck,
  onConfirm,
}: ShopPaymentScreenProps) {
  const { reference, amountPence, status } = payment;
  const bankName = payment.bank.name;
  const customer = resultContent(status, { amountPence, bankName });

  return (
    <ShopLayout mode={mode}>
      <div className={styles.columns}>
        <div className={styles.payment}>
          <Link href="/shop/payments" className={styles.back}>
            Back to payments
          </Link>

          <div className={styles.summary}>
            <div className={styles.lamp}>
              <LampPhoto images={product.images} light={customer.lamp} alt="" sizes="148px" />
            </div>
            <div>
              <h1 className={styles.heading}>Payment {reference}</h1>
              <p className={styles.amount}>{formatPence(amountPence)}</p>
              <p className={styles.product}>{product.name}</p>
            </div>
          </div>

          <ShopStatus status={status} bankName={bankName} />

          <section className={styles.history}>
            <h2 className={styles.subheading}>What&apos;s happened so far</h2>
            <ProgressSteps steps={paymentSteps(payment, now)} variant="history" />
          </section>

          {isWaiting(status) && (
            <div className={styles.actions}>
              {onConfirm && (
                <form action={onConfirm}>
                  <Button type="submit">Demo: bank confirms the payment</Button>
                </form>
              )}
              <LiveUpdates onCheck={onCheck} />
            </div>
          )}
        </div>

        <section className={styles.customer}>
          <h2 className={styles.subheading}>What the customer sees right now</h2>
          {/* A new key loads the customer's page again when the status changes. */}
          <PhoneFrame
            key={status}
            url={customerUrl}
            description={`${customer.heading}. ${customer.keyLine} ${customer.message}`}
          />
        </section>
      </div>
    </ShopLayout>
  );
}
