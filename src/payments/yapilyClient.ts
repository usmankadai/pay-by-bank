import type { z } from "zod";
import type { YapilyKeys } from "./mode";

const address = "https://api.yapily.com";

type Options<T> = {
  // What the answer must look like.
  schema: z.ZodType<T>;
  // Sent as a POST when there is a body, and as a GET when there is not.
  body?: unknown;
  // Proves that the customer approved the payment. Never log it.
  consentToken?: string;
  // How long to wait for an answer, in milliseconds.
  longestWait?: number;
};

// Asks Yapily for something and checks that the answer is what we expected.
// Throws an error if Yapily says no, takes too long, or sends something else.
//
// The logs and errors only ever hold the path and the status number. Yapily's
// own message is left out, in case it holds account details.
export async function askYapily<T>(
  keys: YapilyKeys,
  path: string,
  { schema, body, consentToken, longestWait = 10_000 }: Options<T>,
): Promise<T> {
  const login = Buffer.from(`${keys.applicationId}:${keys.secret}`).toString("base64");
  const headers = new Headers({ Authorization: `Basic ${login}` });
  if (consentToken) headers.set("Consent", consentToken);
  if (body) headers.set("Content-Type", "application/json;charset=UTF-8");

  const response = await fetch(address + path, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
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
