import styles from "./ProgressSteps.module.scss";

export type Step = {
  label: string;
  // Says how far this step has got, because the circle alone is not enough.
  note: string;
  state: "done" | "current" | "todo";
};

export function ProgressSteps({ steps }: { steps: Step[] }) {
  // Safari stops announcing a list when its numbers are hidden. The role keeps it.
  return (
    <ol role="list" className={styles.steps}>
      {steps.map(({ label, note, state }) => (
        <li
          key={label}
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
