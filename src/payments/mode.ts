// "demo" uses made-up banks and needs no keys. "sandbox" uses Yapily's sandbox.
export type Mode = "demo" | "sandbox";

export type YapilyKeys = {
  applicationId: string;
  secret: string;
};

// Gives null when there are no keys, which means demo mode.
export function readYapilyKeys(env: Record<string, string | undefined>): YapilyKeys | null {
  const applicationId = env.YAPILY_APPLICATION_ID?.trim();
  const secret = env.YAPILY_APPLICATION_SECRET?.trim();

  if (!applicationId && !secret) return null;
  // One key is a mistake. Falling back to demo mode would hide it.
  if (!applicationId || !secret) {
    throw new Error(
      "Set both YAPILY_APPLICATION_ID and YAPILY_APPLICATION_SECRET, or leave both empty",
    );
  }
  return { applicationId, secret };
}
