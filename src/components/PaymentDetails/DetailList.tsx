import { Fragment } from "react";
import styles from "./DetailList.module.scss";

type DetailListProps = {
  // Each row is a name and its value, such as ["To", "Lumen House Ltd"].
  rows: [name: string, value: string][];
};

export function DetailList({ rows }: DetailListProps) {
  return (
    <dl className={styles.list}>
      {rows.map(([name, value]) => (
        <Fragment key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
