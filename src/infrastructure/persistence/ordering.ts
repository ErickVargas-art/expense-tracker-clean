import type { Expense } from '../../domain/index.js';

export function byDateThenId(a: Expense, b: Expense): number {
  return a.date.localeCompare(b.date) || Number(a.id) - Number(b.id);
}
