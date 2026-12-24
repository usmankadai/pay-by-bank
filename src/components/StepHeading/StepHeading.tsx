"use client";

import { type ReactNode, useEffect, useRef } from "react";
import styles from "./StepHeading.module.scss";

// The heading of each checkout step. It takes the focus when the step opens, so
// a screen reader says where the customer is now, and Tab carries on from here.
export function StepHeading({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  // -1 lets our code focus the heading without adding it to the Tab order.
  return (
    <h1 ref={heading} tabIndex={-1} className={styles.heading}>
      {children}
    </h1>
  );
}
