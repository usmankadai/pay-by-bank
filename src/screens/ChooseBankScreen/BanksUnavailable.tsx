import { Button } from "@/components/Button/Button";
import styles from "./ChooseBankScreen.module.scss";

export function BanksUnavailable() {
  return (
    // Sending an empty form loads this same page again, even without JavaScript.
    <form className={styles.unavailable}>
      <p>
        <strong>You haven&apos;t paid anything.</strong> We can&apos;t load the list of banks right
        now. Please try again in a moment.
      </p>
      <Button type="submit">Try again</Button>
    </form>
  );
}
