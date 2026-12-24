import { shop } from "@/config/shop";
import styles from "./HelpLine.module.scss";

export function HelpLine({ reference }: { reference: string }) {
  return (
    <p className={styles.help}>
      Need help? Call{" "}
      <a href={`tel:${shop.phone.replaceAll(" ", "")}`} className={styles.phone}>
        {shop.phone}
      </a>{" "}
      and quote <span className={styles.reference}>{reference}</span>.
    </p>
  );
}
