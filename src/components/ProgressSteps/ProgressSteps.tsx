import styles from "./ProgressSteps.module.scss";

export type Step = {
  label: string;
  // Says how far this step has got, because the circle alone is not enough.
  note: string;
  // "stopped" is for a payment that ended without being paid.
  state: "done" | "current" | "todo" | "stopped";
};

type ProgressStepsProps = {
  steps: Step[];
  // "history" has no card of its own, and puts each note at the end of the line.
  variant?: "card" | "history";
};

export function ProgressSteps({ steps, variant = "card" }: ProgressStepsProps) {
  // Safari stops announcing a list when its numbers are hidden. The role keeps it.
  return (
    <ol role="list" className={`${styles.steps} ${styles[variant]}`}>
      {steps.map(({ label, note, state }, index) => (
        <li
          // The same thing can happen twice, so the label is not enough.
          key={index}
          className={`${styles.step} ${styles[state]}`}
          // Screen readers announce this as the current step.
          aria-current={state === "current" ? "step" : undefined}
        >
          <span className={styles.label}>{label}</span>
          <span className={styles.note}>{note}</span>
        </li>
      ))}
    </ol>
  );
}
