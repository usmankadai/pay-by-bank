import { z } from "zod";
import { plainBankIcon } from "@/config/plainBankIcon";
import type { Bank } from "./bank";
import type { YapilyKeys } from "./mode";
import { askYapily } from "./yapilyClient";

// Yapily's docs do not promise any of these, so each one can be missing. A bank
// with a gap is then left out, and the others still show.
const banksSchema = z.object({
  data: z.array(
    z.object({
      id: z.string().optional(),
      name: z.string().optional(),
      environmentType: z.string().optional(),
      countries: z.array(z.object({ countryCode2: z.string().optional() })).default([]),
      features: z.array(z.string()).default([]),
    }),
  ),
});

// The banks in our Yapily account that can take this payment.
export async function listYapilyBanks(keys: YapilyKeys): Promise<Bank[]> {
  const { data } = await askYapily(keys, "/institutions", { schema: banksSchema });

  return data
    .flatMap(({ id, name, environmentType, countries, features }) => {
      // Real money must never move, so a live bank is never shown, even if one is
      // added to the account by mistake.
      const isSandbox = environmentType === "SANDBOX";
      const isBritish = countries.some(({ countryCode2 }) => countryCode2 === "GB");
      const takesPayments = features.includes("CREATE_DOMESTIC_SINGLE_PAYMENT");

      if (!id || !name || !isSandbox || !isBritish || !takesPayments) return [];
      return [{ id, name, icon: plainBankIcon }];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
