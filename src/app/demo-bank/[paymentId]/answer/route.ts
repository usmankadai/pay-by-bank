import { notFound } from "next/navigation";
import { mode } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { saveDemoAnswer } from "@/payments/demoAnswer";

// The demo bank's form is sent here. This is an ordinary web address and not a
// Server Action, so the customer comes back to the shop with a full page load,
// as they would from a real bank.
export async function POST(
  request: Request,
  { params }: RouteContext<"/demo-bank/[paymentId]/answer">,
) {
  if (mode !== "demo") notFound();

  const { paymentId } = await params;
  const next = await saveDemoAnswer(paymentStore, paymentId, await request.formData());

  // 303 tells the browser to open the next address, and not to send the form there.
  return new Response(null, { status: 303, headers: { Location: next } });
}
