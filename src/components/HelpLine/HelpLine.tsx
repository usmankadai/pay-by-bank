import styles from "./HelpLine.module.scss";
import { PhoneLink } from "./PhoneLink";

export function HelpLine({ reference }: { reference: string }) {
  return (
    <p className={styles.help}>
      Need help? Call <PhoneLink /> and quote <span className={styles.reference}>{reference}</span>.
    </p>
  );
}
