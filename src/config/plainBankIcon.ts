import type { Bank } from "@/payments/bank";

// For banks from Yapily. We never show a real bank's logo, so they all share this
// drawing of a bank.
export const plainBankIcon: Bank["icon"] = {
  from: "#64788f",
  to: "#2c3a4b",
  path: "M10 20 24 11l14 9ZM15 25v8M24 25v8M33 25v8M10 38h28",
};
