export type PriceRow = {
  currency: string;
  date: string;
  price: number;
};

export type Token = {
  currency: string;
  price: number;
  date: string;
};

const PRICES_URL = "https://interview.switcheo.com/prices.json";

/** Dedupe by currency, keeping the latest date. Omit invalid/missing prices. */
export function dedupeTokens(rows: PriceRow[]): Token[] {
  const byCurrency = new Map<string, Token>();

  for (const row of rows) {
    if (!row.currency || typeof row.price !== "number" || !Number.isFinite(row.price)) {
      continue;
    }

    const existing = byCurrency.get(row.currency);
    if (!existing || new Date(row.date).getTime() >= new Date(existing.date).getTime()) {
      byCurrency.set(row.currency, {
        currency: row.currency,
        price: row.price,
        date: row.date,
      });
    }
  }

  return Array.from(byCurrency.values()).sort((a, b) =>
    a.currency.localeCompare(b.currency),
  );
}

export async function fetchTokens(): Promise<Token[]> {
  const res = await fetch(PRICES_URL);
  if (!res.ok) {
    throw new Error(`Failed to load prices (${res.status})`);
  }
  const data = (await res.json()) as PriceRow[];
  return dedupeTokens(data);
}

/** Convert amount of `from` into `to` using USD-denominated prices. */
export function convertAmount(
  amount: number,
  fromPrice: number,
  toPrice: number,
): number {
  if (!Number.isFinite(amount) || fromPrice <= 0 || toPrice <= 0) {
    return 0;
  }
  return (amount * fromPrice) / toPrice;
}

export function formatAmount(value: number, maxFractionDigits = 6): string {
  if (!Number.isFinite(value) || value === 0) return "0";
  return value.toLocaleString("en-US", {
    maximumFractionDigits: maxFractionDigits,
    minimumFractionDigits: 0,
  });
}

export function formatRate(from: Token, to: Token): string {
  const rate = convertAmount(1, from.price, to.price);
  return `1 ${from.currency} ≈ ${formatAmount(rate, 8)} ${to.currency}`;
}
