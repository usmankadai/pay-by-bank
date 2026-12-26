import Link from "next/link";
import type { Mode } from "@/payments/mode";
import styles from "./DemoNotice.module.scss";

const words: Record<Mode, string> = {
  demo: "Demo checkout. The shop and banks are made up, and no real money moves.",
  sandbox: "Demo checkout, using Yapily's sandbox. The shop is made up, and no real money moves.",
};

// Shown on every step of the checkout, so nobody thinks this is a real shop.
// "shopUrl" adds a link to the shop's side of this payment.
export function DemoNotice({ mode, shopUrl }: { mode: Mode; shopUrl?: string }) {
  return (
    <p className={styles.notice}>
      {words[mode]} {shopUrl && <Link href={shopUrl}>See what the shop sees</Link>}
    </p>
  );
}
