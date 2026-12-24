# AGENTS.md: Pay by bank

Instructions for any coding agent working in this repository. Read this file fully before writing code.

## 1. What this is

A demo checkout where a customer buys one lamp and pays straight from their bank account, using Yapily's sandbox. It is an independent portfolio project by Usman Kadai and is not affiliated with Yapily.

**The point of the project:** most payment demos show the payment working. This one focuses on what the customer sees when a payment is slow, declined, cancelled, timed out or unknown.

**It must always be clear that this is a demo.** No real money moves. The shop (Lumen House) and the demo banks are made up. Do not use Yapily's logo or branding, or real banks' logos.

The layout, wording and colours come from a finished design with dark and light themes. Sections 8 and 9 record what matters from it. The owner can share screens on request.

## 2. How to work

- Work in small steps, one phase at a time (section 11). Stop at the end of each phase and summarise what changed.
- The owner must understand every line. Prefer simple, readable code to clever code, and explain any decision that is not obvious.
- Ask before adding a dependency, changing the stack or widening the scope.
- Never invent Yapily behaviour. Check https://docs.yapily.com (index: https://docs.yapily.com/llms.txt). If the docs do not say, test it in the sandbox and record the result in `docs/sandbox-notes.md`.
- Never ask for, print, log or commit the Yapily secret.
- Do not use em dashes in any interface text, docs or commit messages. Use British English.
- Before calling anything done, run type checks, lint, unit tests, Storybook tests and end-to-end tests.

## 3. Stack

- Next.js (App Router), React, TypeScript in strict mode
- Sass (SCSS modules) with CSS custom properties for theming. No Tailwind and no component library.
- PostgreSQL for payments and their history, behind a small `PaymentStore` interface. Use an in-memory store for local development and tests.
- Zod to validate every request and every Yapily response
- Storybook with the accessibility add-on
- Vitest and Testing Library for unit tests, Playwright with axe for end-to-end tests
- GitHub Actions for CI, Vercel for hosting

## 4. The customer journey

`Product` → `Choose your bank` → `Check your payment` → the bank → `Result`

| Route | Screen |
|---|---|
| `/` | Product page: lamp, price, "Pay by bank" button |
| `/pay/[paymentId]/bank` | Searchable bank list |
| `/pay/[paymentId]/review` | Amount, payee, account, reference, what happens next |
| `/demo-bank/[paymentId]` | Demo mode only: approve, or choose what goes wrong |
| `/pay/callback` | Where the bank sends the customer back |
| `/pay/[paymentId]` | Result page, always showing the current status |
| `/shop/payments` | Part two: the shop's list of payments |
| `/shop/payments/[paymentId]` | Part two: one payment, with the customer's view beside it |

One responsive website, not a mobile app. On a phone everything is one column. On a laptop the lamp and order are on the left and the current step is on the right. The phone frame and the 9:41 clock in the design are for the cover image and shop page only. Never put them on the real checkout.

## 5. Two modes

| Mode | Used when | Behaviour |
|---|---|---|
| `demo` | Default. No keys needed | Made-up banks and a fake bank page where the visitor picks the outcome |
| `sandbox` | Yapily keys are set | Real calls to Yapily's sandbox through `modelo-sandbox` |

Both implement the same `PaymentProvider` interface, so the interface code never knows which one is running. Always show which mode is active.

```ts
interface PaymentProvider {
  listBanks(): Promise<Bank[]>;
  startAuthorisation(payment: Payment, bankId: string): Promise<{ redirectUrl: string }>;
  completeAuthorisation(payment: Payment, callback: URLSearchParams): Promise<PaymentStatus>;
  getStatus(payment: Payment): Promise<PaymentStatus>;
}
```

Demo mode matters because Yapily's docs warn that sandbox payments may go to `COMPLETED` straight away and statuses may not change, so the sandbox cannot be relied on to show every outcome.

## 6. Yapily integration

Checked against Yapily's docs on 24 December 2026. Check again before relying on it.

Base URL `https://api.yapily.com`, Basic auth with the Application ID and Secret. **Server only.**

1. **List banks:** `GET /institutions`. Keep those that support `CREATE_DOMESTIC_SINGLE_PAYMENT`.
2. **Authorise:** `POST /payment-auth-requests` with `applicationUserId`, `institutionId`, `callback` and `paymentRequest` (`type: DOMESTIC_PAYMENT`, `reference`, `paymentIdempotencyId`, `amount`, `payee`). Redirect the customer to the returned `authorisationUrl`.
3. **Callback:** the customer returns with parameters, including a consent token on success. The docs do not describe what arrives on cancel or error, so test it and write it down.
4. **Pay:** `POST /payments` with the `Consent` header and the same `paymentRequest`.
5. **Check:** get payment details until the status is final. This is rate limited, so back off between checks. Yapily recommends webhooks over polling. Webhooks are a later improvement.

Limits: `reference` is under 18 characters. `paymentIdempotencyId` is alphanumeric, 35 characters at most (a UUID without its dashes fits). A payment consent can only be used once.

We use the direct API, not Hosted Pages, because we are building our own bank list and result screens. New applications can make single payments this way.

### The trap: COMPLETED does not mean the money has arrived

Yapily's `COMPLETED` means the bank **accepted** the request. Settlement is shown separately in `isoStatus`. A `COMPLETED` payment can, rarely, still become `FAILED`.

**So never show "Payment received" just because the status is `COMPLETED`.**

| Our status | Comes from |
|---|---|
| `created` | Payment saved, customer has not approved it yet |
| `pending` | Payment `PENDING`, or `COMPLETED` without a settlement code |
| `paid` | `isoStatus` is `ACSC` or `ACCC` |
| `declined` | Payment `FAILED`, or `isoStatus` `RJCT`. Also consent `FAILED` |
| `cancelled` | Consent `REJECTED` (customer said no), or `isoStatus` `CANC` |
| `expired` | Consent `EXPIRED` |
| `checking` | Yapily cannot be reached, times out, or returns something we do not recognise |

Put this mapping in one pure function, `mapYapilyStatus()`, with a unit test for every row and for unknown values. An unknown value must become `checking`, never `declined`.

To settle in the sandbox: which `isoStatus` values `modelo-sandbox` really returns. If it never sends a settlement code, show `pending` with an honest demo note. Do not quietly treat `COMPLETED` as paid.

## 7. Rules that must never break

1. **Never charge twice.** Create and save one `paymentIdempotencyId` before calling Yapily, and reuse it for retries of the same attempt. Pressing the button twice, refreshing, going back or opening two tabs must not create a second payment. "Try again" after a final failure is a new attempt with a new ID.
2. **Never say a payment failed unless we know it did.** If unsure, use `checking` and tell the customer not to pay again.
3. **Do not trust the callback address.** Always confirm the status with Yapily on the server.
4. **Set the price on the server.** Never accept an amount, payee or reference from the browser.
5. **Keep the secret on the server.** No `NEXT_PUBLIC_` variables for keys. Commit `.env.example`, never `.env`.
6. **The result page must survive a refresh** and work if the customer closes the tab and comes back later.
7. **Status can still change.** Save every change with a timestamp. Do not assume `paid` is always final.
8. **Do not log** consent tokens, secrets or account details.

## 8. Screens and wording

Use this wording. `{bank}` is the chosen bank.

| Status | Heading | Key line | Lamp | Buttons |
|---|---|---|---|---|
| `paid` | Payment received | Lumen House has your £64.00. | Lit | Back to the start |
| `pending` | Waiting for your bank | Please don't pay again. | Dim | Check again |
| `checking` | We're still checking | Please don't pay again yet. | Dim | Check again |
| `declined` | Payment declined | No money has left your account. | Off | Try again / Use a different bank |
| `cancelled` | Payment cancelled | No money has left your account. | Off | Go back to payment / Use a different bank |
| `expired` | Time ran out | No money has left your account. | Off | Start again / Use a different bank |

- `pending` also shows three steps: "You approved £64.00", "{bank} is sending it", "Lumen House receives it".
- `pending`, `checking`, `declined` and `expired` show a help line with the phone number and reference. Use 020 7946 0000, which is reserved for fiction.
- The design says customers have 10 minutes to approve, and that a cancelled order is saved for 30 minutes. **These are placeholders.** Match them to real behaviour or remove them.
- The design also says "we'll email you". Do not say this unless emails are really sent. In the demo, use "You can come back to this page any time to check."

**The lamp is a supporting signal only.** The heading, icon and key line must always say the same thing in words.

## 9. Design tokens

Font: Figtree (400, 500, 600, 700). Set the theme with `data-theme="dark"` or `"light"` on `<html>`, and follow the system setting by default. Components use tokens only, never raw colours.

```scss
:root,
[data-theme='dark'] {
  --bg: #0f1a34;
  --text: #f3f6ff;
  --text-soft: #dbe3f6;
  --text-muted: #b1bfdc;
  --link: #ffe0ae;
  --line: rgb(190 206 240 / 18%);
  --card: linear-gradient(180deg, #1f2d50, #18233f);
  --field: #0b1429;
  --field-border: #60719a;
  --primary: linear-gradient(180deg, #fff4df, #f6d6a3);
  --primary-text: #1b1408;
  --secondary: linear-gradient(180deg, #2b3d66, #1f2e51);
  --status-paid-text: #6fdca6;
  --status-pending-text: #ffc871;
  --status-declined-text: #ff9d94;
  --status-cancelled-text: #c3cee6;
  --status-expired-text: #cbb3ff;
  --status-checking-text: #92c5ff;
}

[data-theme='light'] {
  --bg: #eef1f7;
  --text: #14203d;
  --text-soft: #33415f;
  --text-muted: #52607d;
  --link: #1f3f8f;
  --line: rgb(20 32 61 / 13%);
  --card: #ffffff;
  --field: #ffffff;
  --field-border: #7c89a6;
  --primary: linear-gradient(180deg, #2b4176, #17264d);
  --primary-text: #ffffff;
  --secondary: linear-gradient(180deg, #ffffff, #f4f6fb);
  --status-paid-text: #17683f;
  --status-pending-text: #8a5200;
  --status-declined-text: #a8271f;
  --status-cancelled-text: #43506b;
  --status-expired-text: #573c9c;
  --status-checking-text: #1c5296;
}

/* Status badge and icon backgrounds are the same in both themes, with #101a33 on top. */
:root {
  --status-paid: #6fdca6;
  --status-pending: #ffc871;
  --status-declined: #ff9d94;
  --status-cancelled: #c3cee6;
  --status-expired: #cbb3ff;
  --status-checking: #92c5ff;
}
```

Radius: 16px for buttons, 22px for cards, 28px for the phone sheet. Buttons are at least 54px tall, and every other control at least 44px.

**Images:** `public/products/walnut-desk-lamp/` holds `lamp-on.jpg`, `lamp-dim.jpg` and `lamp-off.jpg`. The photo stays dark in both themes. Fade between them over 700ms, with no fade when the visitor prefers reduced motion.

**Demo banks:** Alder Bank, Beacon, Castlegate, Harbour Bank, Kestrel Bank, Northwold.

## 10. Quality bar

### Accessibility
- Meet WCAG 2.2 AA in both themes. Check contrast, do not assume it.
- Everything works by keyboard with a visible focus ring.
- Move focus to the heading when the step changes. Announce status changes with a polite live region.
- Never show status by colour alone.
- Works at 320px wide and at 200% zoom.

### Tests that must exist
- Every row of the status mapping, plus unknown values
- Pressing Pay twice creates one payment
- Refreshing or going back from the result page does not start a new payment
- Changing the amount in the browser has no effect
- Yapily being down shows `checking`, not `declined`
- Each of the six results, end to end in demo mode
- axe finds no violations on every screen, in both themes

### Storybook
Every component and screen gets a story, in light and dark, with a theme switch in the toolbar.

- **Foundations:** colours, type, spacing, and what each status colour means
- **Components:** Button, BankTile, BankSearch, StatusBadge, ProgressSteps, PaymentDetails, LampPhoto, HelpLine
- **Payment results:** all six
- **Edge cases:** long bank names, no banks found, loading, Yapily unavailable
- **Guidelines:** how to word payment messages, and why. Include "never say failed unless you know" and "say what happened to the money first". Put real care into this page.

### README
One page: what it is, a link to try it, how a payment flows, the COMPLETED trap, what is mocked, how AI was used, and what comes next.

## 11. Order of work

1. **Setup:** project, strict TypeScript, tokens, both themes, Storybook, CI
2. **Components**, each with its story and tests
3. **Demo mode:** the full journey from product to all six results
4. **Safety rules** from section 7, with their tests
5. **Sandbox mode:** one real sandbox payment through `modelo-sandbox`
6. **Deploy**, README and a 60 second video
7. **Part two:** the shop's payments list and the side by side view

The rules in section 7, their tests and the six results are the core of the project. Everything else can wait for them.

If sandbox mode is not ready at launch, launch in demo mode and say so clearly in the README.

### Part two: the shop side
- A list with reference, amount, bank, time, status and what to do ("Don't ship yet", "Ready to ship"). Filters: All, Needs attention, Paid, Not paid.
- One payment, with its history beside what the customer sees. Both must read the same saved status.
- Refresh by checking every few seconds and stop once the status is settled.
- The page is public, so show no names or account numbers, and give each visitor their own data.

## 12. Later: multiple products

**Do not build this yet.** Launch with one lamp. But make it easy to add:

- Keep all product details in one place, `src/config/products.ts`. No component may hard-code the lamp's name, price or images.
- Save the `productId` and the price on each payment when it is created, so old payments stay correct if a price changes.
- Store money as whole pence, never as decimals.

```ts
type Product = {
  id: string;
  name: string;
  description: string;
  pricePence: number;
  images: { on: string; dim: string; off: string };
  imageAlt: string;
};
```

When it is time:

1. Add two more **lamps** (for example a floor lamp and a pendant) at different prices. They must be lamps, because lit, dim and off show the payment status.
2. Each needs three matching pictures, taken from the same angle: lit, dim and off.
3. Turn `/` into a simple page of three lamps, and move the product page to `/products/[productId]`.
4. Show the product name in the shop's payments list.
5. Test that each product charges its own price, and that the browser cannot swap a product for a cheaper one.

Still no basket, quantities, accounts or stock. They do not show anything new about payments.

### Other ideas for later
- Webhooks in place of polling
- Refunds
- A Figma file with the main screens

## 13. Out of scope

Real payments, user accounts, a basket, card payments, monthly payments, saved banks, analytics, and AI features.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
