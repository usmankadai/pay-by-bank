import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./BankSearch.module.scss";

export function BankSearchLoading() {
  return (
    <div className={styles.loading}>
      <Spinner />
      <p role="status">Loading banks</p>
    </div>
  );
}
