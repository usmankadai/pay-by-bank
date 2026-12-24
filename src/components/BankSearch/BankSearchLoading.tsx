import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./BankSearch.module.scss";

export function BankSearchLoading() {
  return (
    <div className={styles.search}>
      <div className={styles.emptyField} />
      <p role="status" className={`${styles.heading} ${styles.loading}`}>
        <Spinner />
        Loading banks
      </p>
      <div aria-hidden="true" className={styles.list}>
        {[1, 2, 3, 4, 5, 6].map((tile) => (
          <div key={tile} className={styles.emptyTile} />
        ))}
      </div>
    </div>
  );
}
