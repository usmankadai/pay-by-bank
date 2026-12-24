# Notes from Yapily's docs

What I found when I read Yapily's docs on 24 December 2026, and what I decided to do about it. I have not tested any of this in the sandbox yet. Those results will go in `docs/sandbox-notes.md`.

## Paid

`COMPLETED` only means that the bank accepted the payment. The settlement code, `isoStatus`, says whether the money has moved:

| Code | What Yapily says it means |
|---|---|
| `ACSC` | Settled on the **customer's** account |
| `ACCC` | Settled on the **shop's** account |

Only `ACCC` says that the shop has the money. Yapily also says that most UK banks report no further than `ACSC`, so waiting for `ACCC` would leave most customers on "Waiting for your bank" for good. So I decided that both count as paid.

Yapily does not guarantee that `isoStatus` is there or that it is right.

## Not sure

These all become `checking`:

- **Payment statuses that are listed but not explained:** `DECLINED`, `EXPIRED`, `COMPLETED_SETTLEMENT_IN_PROCESS`, `ACTIVE`, `INACTIVE` and `UNKNOWN`. The guide only describes `PENDING`, `COMPLETED` and `FAILED`.
- **`isoStatus` `ACCO`**, which is listed but not explained, and `PART`, which is only for bulk payments
- **`FAILED` with a settlement code.** The two disagree, so I cannot say that no money was taken.
- **Consent `AUTHORIZED` or `CONSUMED` with no payment status.** The customer has approved, so the payment may have been sent.

## The list of banks

- **Each bank is marked `SANDBOX` or live.** I only accept `SANDBOX`, so a live bank never shows, even if one is added to my Yapily account by mistake.
- **No field is promised**, so I leave out any bank with something missing and still show the others.
- **Yapily sends each bank's logo.** I do not use them, so every bank from Yapily has the same plain icon.

## Making a payment

1. **Ask for consent.** I save the consent's ID before the customer leaves for their bank.
2. **The customer comes back.** I ignore everything in the callback address except which payment it is for, because anyone can edit it. I ask Yapily about the consent I saved.
3. **Send the payment**, but only if the consent is `AUTHORIZED`. This is the only request that moves money. I mark the payment as sent first, so it can never be sent twice.
4. **Check it** when the customer presses "Check again".

What I decided:

- **If I send a payment and hear nothing back, I do not send it again.** It stays on "We're still checking". Yapily's docs do not say what happens when the same `paymentIdempotencyId` is sent twice.
- **I ask for a one-time token** in the callback, so the consent token is never in an address. I do not use the one-time token, because I get the consent token from Yapily directly.
- **The callback is slower than Yapily's 100ms**, because it waits for the payment to be sent. The customer sees Yapily's page until then.

## To test in the sandbox

The docs do not answer these. Whatever the answers are, a payment is only ever sent once.

- Is the consent token there when I ask for a one-time token and never use it?
- Is it still there after the payment has been made? I need it to check a payment.
- What does the consent's status become when the customer cancels? `access_denied` in the callback covers cancelling, but also needing to log in again, so it does not prove that they cancelled.
- Does Modelo accept a made-up sort code, `00-00-00`?
- Can I ask for consent twice with the same `paymentIdempotencyId`? This happens if the customer goes back and presses "Continue" again.
- Which `isoStatus` codes does Modelo send?

## To remember

- **Joint and business accounts** can need a second person to approve. The payment stays `PENDING` until they do.
- **There are two test banks:** Modelo, which I planned to use, and Yapily Mock, which has features for automated testing.

## Sources

- [Payment status](https://docs.yapily.com/payments/payment-resources/payment-status)
- [Get payment details](https://docs.yapily.com/api-reference/payments/get-payment-details)
- [Understanding consents](https://docs.yapily.com/concepts/consent-lifecycle)
- [Payment consents](https://docs.yapily.com/payments/payment-resources/payment-consents)
- [Callback URL](https://docs.yapily.com/open-banking-flow/handling-redirects/callback-url)
- [Create payment authorisation](https://docs.yapily.com/api-reference/authorisations/create-payment-authorisation)
- [Get consent](https://docs.yapily.com/api-reference/consents/get-consent)
- [Create payment](https://docs.yapily.com/api-reference/payments/create-payment)
- [Get institutions](https://docs.yapily.com/api-reference/institutions/get-institutions)
- [API authentication](https://docs.yapily.com/getting-started/integration-setup/api-authentication)
- [Sandbox overview](https://docs.yapily.com/resources/sandbox/overview)
