# Putting the site online

The site runs on Vercel, with a PostgreSQL database from Neon. Both have a free plan that is enough for a demo. These steps put it online in demo mode, which needs no Yapily keys.

## The first time

1. **Add the project.** In Vercel, choose **Add New**, then **Project**, and import this repository from GitHub. Keep the settings Vercel suggests. The first build will fail and say `Set DATABASE_URL on Vercel`. That is expected.
2. **Add the database.** In Vercel, open **Storage** and choose **Create** next to Neon. Pick the **London** region and the **Free** plan, and turn Auth and Realtime off. Connect it to this project for **Production** and **Preview**. Vercel then sets `DATABASE_URL` itself, so there is no password to copy.
3. **Create the payments table.** On the database's page in Vercel, open **Query** and untick **Read-only**. Paste in everything from [database/schema.sql](../database/schema.sql) and run it, then tick **Read-only** again.
4. **Build it again.** In Vercel, open **Deployments** and redeploy the one that failed.
5. **Try it.** Pay for the lamp, then open the result page's address again. The payment should still be there.

After that, Vercel builds every pull request as a preview, and puts `main` online after each merge.

## What I decided

- **The site and the database are both in London**, set in `vercel.json`. Each page asks the database for the payment, so they should be close together. Vercel would otherwise run the site in the United States.
- **The build fails without a database.** Vercel runs several copies of the site, and each has its own memory. Customers would lose their payments, with no error to explain it.
- **Previews share the database with the live site.** Everything in it is made up, so this is simpler than one database for each preview.
- **Node is fixed at version 24**, in `package.json` and `.nvmrc`. My computer, the checks and the live site all use the same one.
- **No other site can show the checkout inside its own page.** This stops someone hiding it under a fake page to trick a customer into paying.

## Sandbox mode online

Add these in Vercel under **Settings**, then **Environment Variables**, for **Production** only:

- `YAPILY_APPLICATION_ID` and `YAPILY_APPLICATION_SECRET`, marked as sensitive
- `SITE_URL`, which is the live address of the site

Try sandbox mode on your own computer first.

## Sources

- [Vercel: function regions](https://vercel.com/docs/functions/configuring-functions/region)
- [Neon: the Vercel integration](https://neon.com/docs/guides/vercel-managed-integration)
