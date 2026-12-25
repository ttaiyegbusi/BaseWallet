const nairaFormat = new Intl.NumberFormat("en-NG");

/** "₦1,180,000" */
export function formatNaira(amount: number): string {
  return `₦${nairaFormat.format(amount)}`;
}

/** "₦1.18M" */
export function formatNairaShort(amount: number): string {
  return `₦${(amount / 1_000_000).toFixed(2)}M`;
}
