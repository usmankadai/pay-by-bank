import Link from "next/link";
import { type Filter, filters } from "@/shop/shopPayments";
import styles from "./PaymentFilters.module.scss";

const labels: Record<Filter, string> = {
  all: "All",
  attention: "Needs attention",
  paid: "Paid",
  "not-paid": "Not paid",
};

// Each filter is a link, so it works without JavaScript, and can be bookmarked.
export function PaymentFilters({ current }: { current: Filter }) {
  return (
    <nav aria-label="Filter payments" className={styles.filters}>
      {filters.map((filter) => (
        <Link
          key={filter}
          href={filter === "all" ? "/shop/payments" : `/shop/payments?show=${filter}`}
          aria-current={filter === current ? "page" : undefined}
          className={styles.filter}
        >
          {labels[filter]}
        </Link>
      ))}
    </nav>
  );
}
