import type { ComponentProps } from "react";
import styles from "./Button.module.scss";

// "disabled" is left out on purpose. The design has no disabled button, and one
// that cannot be pressed or focused does not tell the customer why.
type ButtonProps = Omit<ComponentProps<"button">, "className" | "disabled"> & {
  variant?: "primary" | "secondary";
};

export function Button({ variant = "primary", type = "button", ...props }: ButtonProps) {
  // Browsers treat a button in a form as "submit" unless told otherwise, so we
  // default to "button". A form then has to ask for a submit button.
  return <button {...props} type={type} className={`${styles.button} ${styles[variant]}`} />;
}
