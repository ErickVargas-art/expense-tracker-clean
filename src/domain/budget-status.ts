import { ALERT_THRESHOLD_PERCENT } from './business-rules.js';
import { toCents } from './money.js';

export const BudgetStatus = {
  OK: 'OK',
  NEAR_LIMIT: 'CERCA DEL LÍMITE',
  EXCEEDED: 'EXCEDIDO',
  NO_BUDGET: 'SIN PRESUPUESTO',
} as const;

export type BudgetStatus = (typeof BudgetStatus)[keyof typeof BudgetStatus];

/**
 * Rule: compares what was spent in a month against the budget of the category.
 * - more than 100 % of the budget                  -> EXCEDIDO
 * - otherwise, reaching the alert threshold (76 %) -> CERCA DEL LÍMITE
 * - otherwise                                      -> OK
 * - no budget defined                              -> SIN PRESUPUESTO
 */
export function evaluateBudget(spent: number, budget: number | null): BudgetStatus {
  if (budget === null) return BudgetStatus.NO_BUDGET;
  const spentCents = toCents(spent);
  const budgetCents = toCents(budget);
  if (spentCents > budgetCents) return BudgetStatus.EXCEEDED;
  if (spentCents * 100 >= budgetCents * ALERT_THRESHOLD_PERCENT) return BudgetStatus.NEAR_LIMIT;
  return BudgetStatus.OK;
}
