# The database

Payments are saved in PostgreSQL. Without a database the site still works on your computer, but it keeps payments in memory and loses them when the server stops. On Vercel a database is required. See [deploying.md](deploying.md).

## Set one up on your computer

You need PostgreSQL running. I use version 16 from Homebrew.

1. Make two empty databases. The second one is only for tests.

   ```bash
   createdb pay_by_bank && createdb pay_by_bank_test
   ```

2. Add this line to `.env.local`:

   ```
   DATABASE_URL=postgres://localhost:5432/pay_by_bank
   ```

3. Create the payments table in each one:

   ```bash
   pnpm db:setup
   ```

   ```bash
   DATABASE_URL=postgres://localhost:5432/pay_by_bank_test pnpm db:setup
   ```

## Test with it

```bash
TEST_DATABASE_URL=postgres://localhost:5432/pay_by_bank_test pnpm test:unit
```

Without `TEST_DATABASE_URL`, the database tests are skipped and the end-to-end tests keep payments in memory. CI always tests with a real database.

## What I decided

- **One table, with the history on the same row.** A status and its history change in one step, so they can never disagree.
- **Each change is one SQL statement.** PostgreSQL makes two changes to the same payment take turns. This is what stops a payment being sent twice, even with several copies of the server running.
- **Plain SQL with the `pg` package.** There are only a few queries, so I did not need a bigger tool to write them for me.
- **Consent tokens are never saved.** The server asks Yapily for the token each time it needs it.

## What is missing

`pnpm db:setup` creates the table, but it does not change one that is already there. If I add a column after launch, I will need a way to update the live database.
