import { ButtonLink } from "@/components/Button/ButtonLink";
import { PhoneLink } from "@/components/HelpLine/PhoneLink";
import { MessageScreen } from "./MessageScreen";

export function OrderNotFound() {
  return (
    <MessageScreen heading="We can't find that order">
      <p>
        <strong>If you&apos;ve already approved a payment, please don&apos;t pay again.</strong>{" "}
        Call us on <PhoneLink /> and we&apos;ll look for it.
      </p>
      <p>The link may be old, or part of it may be missing.</p>
      <ButtonLink href="/">Back to the start</ButtonLink>
    </MessageScreen>
  );
}
