const nairaFormat = new Intl.NumberFormat("en-NG");

/** "₦1,180,000" */
export function formatNaira(amount: number): string {
  return `₦${nairaFormat.format(amount)}`;
}

/** "₦1.18M", or "₦708K" below a million */
export function formatNairaShort(amount: number): string {
  if (amount < 999_500) return `₦${Math.round(amount / 1_000)}K`;
  return `₦${(amount / 1_000_000).toFixed(2)}M`;
}
