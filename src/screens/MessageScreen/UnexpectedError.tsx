import { Button } from "@/components/Button/Button";
import { ButtonLink } from "@/components/Button/ButtonLink";
import { MessageScreen } from "./MessageScreen";

// This can appear at any step, even after the customer has approved a payment.
// We do not know how it went, so we never say that it failed.
export function UnexpectedError({ onTryAgain }: { onTryAgain: () => void }) {
  return (
    <MessageScreen heading="Something went wrong">
      <p>
        <strong>If you&apos;ve already approved a payment, please don&apos;t pay again yet.</strong>{" "}
        This page had a problem, but your payment may still have gone through.
      </p>
      <Button onClick={onTryAgain}>Try again</Button>
      <ButtonLink href="/" variant="secondary">
        Back to the start
      </ButtonLink>
    </MessageScreen>
  );
}
