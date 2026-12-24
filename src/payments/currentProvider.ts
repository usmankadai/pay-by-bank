import "server-only";
import { paymentStore } from "./currentStore";
import { demoProvider } from "./demoProvider";
import { type Mode, readSiteUrl, readYapilyKeys } from "./mode";
import type { PaymentProvider } from "./paymentProvider";
import { createYapilyProvider } from "./yapilyProvider";

const keys = readYapilyKeys(process.env);

export const mode: Mode = keys ? "sandbox" : "demo";

export const paymentProvider: PaymentProvider = keys
  ? createYapilyProvider(keys, paymentStore, readSiteUrl(process.env))
  : demoProvider;
