import { z } from "zod";
import type { Bank } from "./bank";
import type { PaymentProvider } from "./paymentProvider";
import type { PaymentStore } from "./paymentStore";

const formSchema = z.object({ bankId: z.string().min(1).max(100) });

// Gives null when the banks cannot be reached, so the page can say so.
export async function loadBanks(provider: PaymentProvider): Promise<Bank[] | null> {
  try {
    return await provider.listBanks();
  } catch {
    // The error itself is not logged, in case it holds a key or account details.
    console.error("Could not load the list of banks");
    return null;
  }
}

// Saves the customer's bank and returns the address of the page to show next.
export async function chooseBank(
  store: PaymentStore,
  provider: PaymentProvider,
  paymentId: string,
  form: FormData,
): Promise<string> {
  const { bankId } = formSchema.parse(Object.fromEntries(form));

  const payment = await store.get(paymentId);
  if (!payment) throw new Error("Payment not found");

  // The bank already has this payment, so it is too late to change to another.
  if (payment.status !== "created") return `/pay/${payment.id}`;

  // The bank page explains that the banks cannot be reached.
  const banks = await loadBanks(provider);
  if (!banks) return `/pay/${payment.id}/bank`;

  if (!banks.some((bank) => bank.id === bankId)) throw new Error("Unknown bank");

  await store.setBank(payment.id, bankId);
  return `/pay/${payment.id}/review`;
}
