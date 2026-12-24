import styles from "./Spinner.module.scss";

// A small bank with a ring turning around it. Always put words beside it,
// because it is hidden from screen readers.
export function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={styles.spinner}>
      <circle cx="32" cy="32" r="29" className={styles.track} />
      <circle cx="32" cy="32" r="29" pathLength="100" className={styles.ring} />
      <path d="M20 28 32 20l12 8ZM24 33v8M32 33v8M40 33v8M20 45h24" />
    </svg>
  );
}
