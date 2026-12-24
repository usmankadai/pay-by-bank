import { ButtonLink } from "@/components/Button/ButtonLink";
import { MessageScreen } from "./MessageScreen";

export function PageNotFound() {
  return (
    <MessageScreen heading="We can't find that page">
      <p>The link may be old, or part of it may be missing.</p>
      <ButtonLink href="/">Back to the start</ButtonLink>
    </MessageScreen>
  );
}
