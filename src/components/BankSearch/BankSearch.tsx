"use client";

import { useState } from "react";
import { BankTile } from "@/components/BankTile/BankTile";
import type { Bank } from "@/payments/bank";
import styles from "./BankSearch.module.scss";

type BankSearchProps = {
  banks: Bank[];
  // The form holds one field, "bankId".
  onChoose: (form: FormData) => void | Promise<void>;
};

export function BankSearch({ banks, onChoose }: BankSearchProps) {
  const [query, setQuery] = useState("");

  const search = query.trim().toLowerCase();
  const matches = banks.filter((bank) => bank.name.toLowerCase().includes(search));
  const notFound = search !== "" && matches.length === 0;

  let message = "";
  if (notFound) {
    message = "We can't find that bank. Check the spelling and try again.";
  } else if (search !== "") {
    message = matches.length === 1 ? "1 bank found" : `${matches.length} banks found`;
  }

  return (
    <div className={styles.search}>
      <div className={styles.field}>
        <svg aria-hidden="true" viewBox="0 0 22 22" className={styles.icon}>
          <circle cx="9.5" cy="9.5" r="6" />
          <path d="M14 14l5 5" />
        </svg>
        <input
          type="search"
          aria-label="Search banks"
          placeholder="Search banks"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={styles.input}
        />
      </div>

      <h2 className={styles.heading}>{search === "" ? "Popular banks" : "Matching banks"}</h2>

      {/* The search box stays outside this form. Inside it, pressing Enter while
          searching would choose the first bank. */}
      <form action={onChoose}>
        {/* Safari stops announcing a list when its bullets are hidden. The role keeps it. */}
        <ul role="list" className={styles.list}>
          {matches.map((bank) => (
            <li key={bank.id}>
              <BankTile bank={bank} type="submit" name="bankId" value={bank.id} />
            </li>
          ))}
        </ul>
      </form>

      {/* Screen readers read this out when it changes. Everyone else can see the
          list, so the number of banks is hidden and only "not found" is shown. */}
      <p role="status" className={notFound ? styles.notFound : styles.screenReaderOnly}>
        {message}
      </p>
    </div>
  );
}
