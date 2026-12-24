import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Button.module.scss";

type ButtonLinkProps = {
  href: string;
  variant?: "primary" | "secondary";
  children: ReactNode;
};

// Looks like a button, but goes to another page, so it is a real link. Screen
// readers then say "link", and it can be opened in a new tab.
export function ButtonLink({ href, variant = "primary", children }: ButtonLinkProps) {
  return (
    <Link href={href} className={`${styles.button} ${styles[variant]} ${styles.link}`}>
      {children}
    </Link>
  );
}
