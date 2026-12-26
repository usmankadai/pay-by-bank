"use client";

import { useEffect, useState } from "react";
import styles from "./LiveUpdates.module.scss";

// Checks after 3 seconds, then waits a little longer each time, up to 30 seconds.
// Yapily limits how often we can ask. It stops after about 12 minutes, so a
// forgotten tab does not keep asking all day.
const mostChecks = 30;
const waitBefore = (checks: number) => Math.min(3000 * 1.3 ** checks, 30_000);

// Show this only while a payment is waiting. Once it has gone, the checks stop.
export function LiveUpdates({ onCheck }: { onCheck: () => Promise<void> }) {
  const [checks, setChecks] = useState(0);
  const hasStopped = checks >= mostChecks;

  useEffect(() => {
    if (hasStopped) return;

    const timer = setTimeout(async () => {
      try {
        // Nobody is looking at a hidden tab, so there is no need to ask.
        if (!document.hidden) await onCheck();
      } catch {
        // They may be offline for a moment. The next check tries again.
      }
      setChecks(checks + 1);
    }, waitBefore(checks));

    return () => clearTimeout(timer);
  }, [checks, hasStopped, onCheck]);

  return (
    <p className={styles.note}>
      {hasStopped ? "Refresh the page to check again." : "This page updates by itself."}
    </p>
  );
}
