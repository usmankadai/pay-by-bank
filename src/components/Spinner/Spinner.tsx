import styles from "./Spinner.module.scss";

// Shows that something is still happening. Always put words beside it, because
// it is hidden from screen readers.
export function Spinner() {
  return <span aria-hidden="true" className={styles.spinner} />;
}
