import { PaymentSummary } from "@/blocks/PaymentSummary/PaymentSummary";
import { BackLink } from "@/components/BackLink/BackLink";
import { Button } from "@/components/Button/Button";
import { DemoNotice } from "@/components/DemoNotice/DemoNotice";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import type { Product } from "@/config/products";
import type { Mode } from "@/payments/mode";
import { formatPence } from "@/payments/money";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import styles from "./ReviewScreen.module.scss";

type ReviewScreenProps = {
  product: Product;
  payment: { reference: string; amountPence: number; payee: string };
  bankName: string;
  mode: Mode;
  changeBankHref: string;
  onContinue: () => void | Promise<void>;
};

export function ReviewScreen({
  product,
  payment,
  bankName,
  mode,
  changeBankHref,
  onContinue,
}: ReviewScreenProps) {
  return (
    <CheckoutLayout product={product} light="on" order={payment} variant="plain">
      <div className={styles.top}>
        <BackLink href={changeBankHref} label="Change bank" />
        <StepHeading>Check your payment</StepHeading>
      </div>

      <PaymentSummary
        product={product}
        amountPence={payment.amountPence}
        payee={payment.payee}
        bankName={bankName}
        reference={payment.reference}
      />

      <h2 className={styles.nextHeading}>What happens next</h2>
      <ol className={styles.next}>
        <li>We take you to {bankName}.</li>
        <li>
          You log in there and approve the {formatPence(payment.amountPence)}. We never see your
          login details.
        </li>
        <li>Your bank brings you back here.</li>
      </ol>

      <form action={onContinue} className={styles.agree}>
        <p>You&apos;re agreeing to this one payment. It doesn&apos;t give us access to your account.</p>
        <Button type="submit">Continue to {bankName}</Button>
        <DemoNotice mode={mode} />
      </form>
    </CheckoutLayout>
  );
}
