import styles from "./page.module.scss";

export default function HomePage() {
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1>Pay by bank</h1>
        <p>This is a demo. The shop is made up, and no real money moves.</p>
      </div>
    </main>
  );
}
