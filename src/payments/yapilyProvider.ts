import type { YapilyKeys } from "./mode";
import type { PaymentProvider } from "./paymentProvider";
import { listYapilyBanks } from "./yapilyBanks";

// Sandbox mode. For now it can only list the banks.
export function createYapilyProvider(keys: YapilyKeys): PaymentProvider {
  async function notBuiltYet(): Promise<never> {
    throw new Error("Sandbox payments are not built yet");
  }

  return {
    listBanks: () => listYapilyBanks(keys),
    startAuthorisation: notBuiltYet,
    completeAuthorisation: notBuiltYet,
    getStatus: notBuiltYet,
  };
}
