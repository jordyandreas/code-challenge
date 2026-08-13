/** Switcheo token SVG via jsDelivr (case-sensitive symbol). */
export function tokenIconUrl(symbol: string): string {
  return `https://cdn.jsdelivr.net/gh/Switcheo/token-icons@main/tokens/${encodeURIComponent(symbol)}.svg`;
}

export function tokenInitials(symbol: string): string {
  const clean = symbol.replace(/[^a-zA-Z0-9]/g, "");
  if (clean.length <= 2) return clean.toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}
