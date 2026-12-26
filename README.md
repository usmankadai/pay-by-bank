# Pay by bank

A demo checkout where you buy one lamp and pay straight from your bank account.

Most payment demos show the payment working. I built this one to show what the customer sees when it does not: when a payment is slow, declined, cancelled, timed out or unknown.

**[Try it](https://pay-by-bank.usmankadai.dev)**. Pick any bank, then choose what happens to your payment.

**[See every screen and component](https://pay-by-bank-storybook.usmankadai.dev)** in Storybook, in light and dark.

![Three results side by side: waiting for your bank, still checking, and payment declined](docs/images/results.jpg)

No real money moves, and the shop, Lumen House, is made up. This is my own project and is not affiliated with Yapily.

## How a payment flows

1. **Choose a bank.** The server saves the payment first, with its price. The browser never sends an amount.
2. **Check the payment**, then go to the bank to approve it.
3. **Come back.** Anyone can edit the address the customer comes back on, so it only says which payment to look up. The server asks the bank how it went.
4. **See the result.** The page has its own address, so it still works after a refresh, or if you come back later.

The shop has its own side too. Its [list of payments](https://pay-by-bank.usmankadai.dev/shop/payments) says which orders are safe to ship, and each payment shows its history beside what the customer sees. You only see the payments you made yourself.

There are two modes. The screens never know which one is running.

| Mode | What it uses |
|---|---|
| Demo | Made-up banks, and a bank page where you pick the result. This is what is online. |
| Sandbox | [Yapily](https://www.yapily.com)'s test banks. It is built and tested against a stand-in, but I have not run it with the real sandbox yet. |

## The trap: completed does not mean paid

Yapily marks a payment `COMPLETED` when the bank **accepts** it. The money may not have moved, and the payment can still fail.

A shop that treats `COMPLETED` as paid could ship a lamp it never gets paid for. So I only show "Payment received" when a separate settlement code says that the money has moved. Until then the customer sees "Waiting for your bank".

Three rules follow from this:

- **Never say a payment failed unless we know it did.** If the bank cannot be reached, the page says "We're still checking" and asks the customer not to pay again.
- **Never charge twice.** Pressing the button twice, refreshing, going back or opening two tabs still makes one payment.
- **Say what happened to the money first**, before anything else.

[docs/yapily-notes.md](docs/yapily-notes.md) has the details, and what I still need to find out.

## What is made up

- The shop, the lamp, the banks and the phone number
- In demo mode, the bank's answer, because you choose it
- The payments, although they are saved in a real database

## Decisions I made

- **Design the bad days first.** I designed all six results before any code, because an unclear payment page is what makes people pay twice.
- **Build a demo mode.** Yapily's test banks may complete a payment straight away, so they cannot show every result. In demo mode, anyone can see all six.
- **Treat a payment as paid once it has left the customer's account.** Most UK banks never report more than that, so waiting longer would leave customers wondering for good.
- **Let the lamp show the result, but never on its own.** It is lit, dim or off, and the words always say the same thing.

I used an AI coding agent to build faster, working from my designs and the rules I wrote in [AGENTS.md](AGENTS.md). I approved each step before it went in.

## Run it

You need Node 24 and [pnpm](https://pnpm.io/installation). Demo mode needs no keys and no database.

```bash
pnpm install
pnpm dev
```

`pnpm storybook` shows every component and screen on its own, in light and dark, with a guide to wording payment messages.

| Command | What it checks |
|---|---|
| `pnpm test:unit` | The payment rules |
| `pnpm test:storybook` | Every story, with its accessibility, in both themes |
| `pnpm build && pnpm test:e2e` | The whole journey in a real browser |

The browser tests need Chromium. Install it once with `pnpm exec playwright install chromium`.

It is built with Next.js, TypeScript, Sass and PostgreSQL. More on [the database](docs/database.md) and [putting it online](docs/deploying.md).

## What comes next

- A real payment through Yapily's sandbox
- Webhooks, so that Yapily tells the shop about changes and it does not have to keep asking
