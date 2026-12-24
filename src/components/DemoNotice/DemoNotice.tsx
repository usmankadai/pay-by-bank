import styles from "./DemoNotice.module.scss";

// Shown on every step of the checkout, so nobody thinks this is a real shop.
export function DemoNotice() {
  return (
    <p className={styles.notice}>
      Demo checkout. The shop and banks are made up, and no real money moves.
    </p>
  );
}
