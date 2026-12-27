export function formatINR(
  amount: number,
  options?: { decimals?: number; includeSymbol?: boolean }
): string {
  const { decimals = 0, includeSymbol = true } = options ?? {};
  const isNeg = amount < 0;
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);
  const sym = includeSymbol ? "₹" : "";
  return `${isNeg ? "-" : ""}${sym}${formatted}`;
}

export function formatSignedINR(
  amount: number,
  options?: { showPlus?: boolean; decimals?: number }
): string {
  const { showPlus = false, decimals = 0 } = options ?? {};
  if (amount < 0) {
    return `-₹${formatINR(Math.abs(amount), { decimals, includeSymbol: false })}`;
  }
  if (amount > 0 && showPlus) {
    return `+₹${formatINR(amount, { decimals, includeSymbol: false })}`;
  }
  return `₹${formatINR(amount, { decimals, includeSymbol: false })}`;
}

export function formatLakhsCompact(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 100000) {
    return `₹${(amount / 100000).toFixed(2)}L`;
  }
  return formatINR(amount);
}
