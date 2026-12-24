// Reads a token from the page, so the guide always shows the value we really use.
export function readToken(token: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  // Without this, a renamed token would show nothing and still pass.
  if (!value) throw new Error(`There is no token called ${token}`);
  return value;
}

// Such as "1.5rem (24px)". 1rem is 16px, unless the customer changes their
// browser's text size.
export function describeSize(token: string): string {
  const value = readToken(token);
  if (!value.endsWith("rem")) return value;

  const rem = parseFloat(value);
  return `${rem}rem (${rem * 16}px)`;
}
