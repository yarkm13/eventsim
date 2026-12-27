// Saving up from a steady income, per day, week or any other period.

/** Full periods until `cost` is affordable; null if there is no income to get there. */
export function periodsToSave(cost: number, held: number, income: number): number | null {
  if (cost <= held) return 0;
  return income > 0 ? Math.ceil((cost - held) / income) : null;
}

export interface Spending {
  /** Price of one attempt. */
  price: number;
  held: number;
  income: number;
}

/** Chance to have reached a goal by period 0, 1, ... when everything goes into attempts. `cdf` counts attempts. */
export function chanceByPeriod(cdf: readonly number[], { price, held, income }: Spending, periods: number): number[] {
  return Array.from({ length: periods + 1 }, (_, n) => {
    const attempts = Math.floor((held + income * n) / price);
    return cdf[Math.min(attempts, cdf.length - 1)]!;
  });
}
