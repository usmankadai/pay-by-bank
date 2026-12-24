import "server-only";
import { demoProvider } from "./demoProvider";
import { type Mode, readYapilyKeys } from "./mode";
import type { PaymentProvider } from "./paymentProvider";
import { createYapilyProvider } from "./yapilyProvider";

const keys = readYapilyKeys(process.env);

export const mode: Mode = keys ? "sandbox" : "demo";

export const paymentProvider: PaymentProvider = keys ? createYapilyProvider(keys) : demoProvider;
