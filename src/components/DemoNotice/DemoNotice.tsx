import type { Mode } from "@/payments/mode";
import styles from "./DemoNotice.module.scss";

const words: Record<Mode, string> = {
  demo: "Demo checkout. The shop and banks are made up, and no real money moves.",
  sandbox: "Demo checkout, using Yapily's sandbox. The shop is made up, and no real money moves.",
};

// Shown on every step of the checkout, so nobody thinks this is a real shop.
export function DemoNotice({ mode }: { mode: Mode }) {
  return <p className={styles.notice}>{words[mode]}</p>;
}
