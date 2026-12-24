import type { Bank } from "@/payments/bank";
import { demoBanks } from "./demoBanks";
import { plainBankIcon } from "./plainBankIcon";

// A payment only saves its bank's ID and name, so this finds the drawing again.
export function bankIcon(bankId: string): Bank["icon"] {
  return demoBanks.find(({ id }) => id === bankId)?.icon ?? plainBankIcon;
}
