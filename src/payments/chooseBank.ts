import { z } from "zod";
import type { Bank } from "./bank";
import type { PaymentProvider } from "./paymentProvider";
import type { PaymentStore } from "./paymentStore";

const formSchema = z.object({ bankId: z.string().min(1).max(100) });

// How long to wait for the list of banks before telling the customer.
const longestWait = 10_000;

// Gives null when the banks cannot be shown, so the page can say so. That means
// the provider had an error, took too long, or sent an empty list.
export async function loadBanks(provider: PaymentProvider): Promise<Bank[] | null> {
  let timer: NodeJS.Timeout | undefined;
  const tooLong = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Took too long")), longestWait);
  });

  try {
    // Whichever finishes first wins.
    const banks = await Promise.race([provider.listBanks(), tooLong]);
    if (banks.length > 0) return banks;
  } catch {
    // The error itself is not logged, in case it holds a key or account details.
  } finally {
    clearTimeout(timer);
  }

  console.error("Could not load the list of banks");
  return null;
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

  const bank = banks.find((option) => option.id === bankId);
  if (!bank) throw new Error("Unknown bank");

  await store.setBank(payment.id, { id: bank.id, name: bank.name });
  return `/pay/${payment.id}/review`;
}
