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

## To remember for sandbox mode

- **When the customer does not approve**, the callback has `error`, `error-source` and `error-description`. `access_denied` covers cancelling, but also needing to log in again, so it does not prove that the customer cancelled.
- **The callback should answer in under 100ms.** Otherwise the customer waits on Yapily's page.
- **The callback can carry a one-time token** instead of the consent token, which keeps the consent token out of the address.
- **Joint and business accounts** can need a second person to approve. The payment stays `PENDING` until they do.
- **There are two test banks:** Modelo, which I planned to use, and Yapily Mock, which has features for automated testing.

## Sources

- [Payment status](https://docs.yapily.com/payments/payment-resources/payment-status)
- [Get payment details](https://docs.yapily.com/api-reference/payments/get-payment-details)
- [Understanding consents](https://docs.yapily.com/concepts/consent-lifecycle)
- [Payment consents](https://docs.yapily.com/payments/payment-resources/payment-consents)
- [Callback URL](https://docs.yapily.com/open-banking-flow/handling-redirects/callback-url)
- [Get institutions](https://docs.yapily.com/api-reference/institutions/get-institutions)
- [API authentication](https://docs.yapily.com/getting-started/integration-setup/api-authentication)
- [Sandbox overview](https://docs.yapily.com/resources/sandbox/overview)
