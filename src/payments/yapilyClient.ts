import type { z } from "zod";
import type { YapilyKeys } from "./mode";

const address = "https://api.yapily.com";
const longestWait = 10_000;

// Gets something from Yapily and checks that it is what we expected. Throws an
// error if Yapily says no, takes too long, or sends something else.
//
// The logs and errors only ever hold the path and the status number. Yapily's
// own message is left out, in case it holds account details.
export async function getFromYapily<T>(
  keys: YapilyKeys,
  path: string,
  schema: z.ZodType<T>,
): Promise<T> {
  const login = Buffer.from(`${keys.applicationId}:${keys.secret}`).toString("base64");

  const response = await fetch(address + path, {
    headers: { Authorization: `Basic ${login}` },
    cache: "no-store",
    signal: AbortSignal.timeout(longestWait),
  });

  if (!response.ok) {
    // 401 means that the keys are wrong or have been replaced.
    console.error(`Yapily answered ${response.status} for ${path}`);
    throw new Error(`Yapily answered ${response.status}`);
  }

  const result = schema.safeParse(await response.json());
  if (!result.success) {
    console.error(`Yapily sent something unexpected for ${path}`);
    throw new Error("Yapily sent something unexpected");
  }
  return result.data;
}
