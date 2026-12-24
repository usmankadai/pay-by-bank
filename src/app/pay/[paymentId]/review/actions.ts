"use server";

import { redirect } from "next/navigation";
import { continueToBank } from "@/payments/continueToBank";
import { paymentProvider } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";

export async function goToBank(paymentId: string) {
  redirect(await continueToBank(paymentStore, paymentProvider, paymentId));
}
