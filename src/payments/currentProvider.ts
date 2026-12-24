import "server-only";
import { demoProvider } from "./demoProvider";
import type { PaymentProvider } from "./paymentProvider";

// Sandbox mode will be chosen here, when the Yapily keys are set.
export const paymentProvider: PaymentProvider = demoProvider;
