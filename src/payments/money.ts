const pounds = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

// We store money as whole pence, because decimals can lose a penny when added up.
// This is the only place that turns pence into pounds, and only to show them.
export function formatPence(pence: number): string {
  return pounds.format(pence / 100);
}
