import { shop } from "@/config/shop";
import styles from "./HelpLine.module.scss";

export function PhoneLink() {
  return (
    <a href={`tel:${shop.phone.replaceAll(" ", "")}`} className={styles.phone}>
      {shop.phone}
    </a>
  );
}
