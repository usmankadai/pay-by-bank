"use client";

import { type ReactNode, useEffect, useRef } from "react";
import styles from "./StepHeading.module.scss";

type StepHeadingProps = {
  size?: "normal" | "large";
  children: ReactNode;
};

// The heading of each checkout step. It takes the focus when the step opens, so
// a screen reader says where the customer is now, and Tab carries on from here.
export function StepHeading({ size = "normal", children }: StepHeadingProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // On the shop's side this page is only a picture on a phone (see PhoneFrame), so
    // it must not take the focus from the page around it.
    if (window.frameElement?.hasAttribute("inert")) return;
    heading.current?.focus();
  }, []);

  // -1 lets our code focus the heading without adding it to the Tab order.
  return (
    <h1 ref={heading} tabIndex={-1} className={`${styles.heading} ${size === "large" ? styles.large : ""}`}>
      {children}
    </h1>
  );
}
