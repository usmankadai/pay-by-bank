import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { paymentProvider } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { finishPayment } from "@/payments/finishPayment";

// Where the bank sends the customer back to.
export async function GET(request: NextRequest) {
  redirect(await finishPayment(paymentStore, paymentProvider, request.nextUrl.searchParams));
}
