"use server";

import { redirect } from "next/navigation";
import { chooseBank } from "@/payments/chooseBank";
import { paymentProvider } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";

export async function saveBank(paymentId: string, form: FormData) {
  redirect(await chooseBank(paymentStore, paymentProvider, paymentId, form));
}
