"use client";

import { useActionState } from "react";
import { Button } from "@/components/Button/Button";
import styles from "./CheckAgain.module.scss";

type CheckAgainProps = {
  // Asks for the latest status, and returns the time it was checked.
  onCheck: () => Promise<string>;
  bankName: string;
};

// The status often stays the same, so say that we did check. Otherwise the button
// would seem to do nothing.
export function CheckAgain({ onCheck, bankName }: CheckAgainProps) {
  const [checkedAt, check, isChecking] = useActionState(onCheck, "");

  return (
    <form action={check} className={styles.form}>
      <p role="status" className={styles.message}>
        {checkedAt && `Checked at ${checkedAt}. No news from ${bankName} yet.`}
      </p>
      <Button type="submit">{isChecking ? "Checking…" : "Check again"}</Button>
    </form>
  );
}
