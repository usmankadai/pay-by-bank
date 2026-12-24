import type { ReactNode } from "react";
import { shop } from "@/config/shop";
import type { Mode } from "@/payments/mode";
import styles from "./ShopLayout.module.scss";

const notices: Record<Mode, string> = {
  demo: "Demo data. No real customers or money.",
  sandbox: "Test data from Yapily's sandbox. No real customers or money.",
};

// Every page on the shop's side uses this.
export function ShopLayout({ mode, children }: { mode: Mode; children: ReactNode }) {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <p className={styles.name}>{shop.name}</p>
        <p className={styles.notice}>{notices[mode]}</p>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
