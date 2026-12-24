import { shop } from "@/config/shop";
import { formatPence } from "@/payments/money";
import type { ResultStatus } from "@/payments/status";

type ResultContent = {
  heading: string;
  // The most important thing to know, which is what happened to the money.
  keyLine: string;
  message: string;
  lamp: "on" | "dim" | "off";
};

const noMoneyTaken = "No money has left your account.";
const comeBack = "You can come back to this page any time to check.";

// Every word on the six result pages that depends on the status.
export function resultContent(
  status: ResultStatus,
  { amountPence, bankName }: { amountPence: number; bankName: string },
): ResultContent {
  switch (status) {
    case "paid":
      return {
        heading: "Payment received",
        keyLine: `${shop.name} has your ${formatPence(amountPence)}.`,
        message: "Your lamp ships within 2 working days.",
        lamp: "on",
      };
    case "pending":
      return {
        heading: "Waiting for your bank",
        keyLine: "Please don't pay again.",
        message: `This usually takes a few minutes. ${comeBack}`,
        lamp: "dim",
      };
    case "checking":
      return {
        heading: "We're still checking",
        keyLine: "Please don't pay again yet.",
        message: `We can't reach ${bankName} right now, so we don't know if your payment went through. ${comeBack}`,
        lamp: "dim",
      };
    case "declined":
      return {
        heading: "Payment declined",
        keyLine: noMoneyTaken,
        message: `${bankName} didn't give us a reason. It's often a daily limit or not enough money in the account.`,
        lamp: "off",
      };
    case "cancelled":
      return {
        heading: "Payment cancelled",
        keyLine: noMoneyTaken,
        message: "You cancelled at your bank. You can go back and pay when you're ready.",
        lamp: "off",
      };
    case "expired":
      return {
        heading: "Time ran out",
        keyLine: noMoneyTaken,
        message:
          "The payment wasn't approved in time. Start again when your banking app is ready.",
        lamp: "off",
      };
  }
}
