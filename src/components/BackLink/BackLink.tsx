import Link from "next/link";
import styles from "./BackLink.module.scss";

type BackLinkProps = {
  href: string;
  // Says where it goes, for screen readers. Only the arrow is shown.
  label: string;
};

export function BackLink({ href, label }: BackLinkProps) {
  return (
    <Link href={href} aria-label={label} className={styles.back}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className={styles.arrow}>
        <path d="M12.5 4.5 7 10l5.5 5.5" />
      </svg>
    </Link>
  );
}
