import {
  ALERT_THRESHOLD_PERCENT,
  CATEGORY_CODES,
  categoryLabel,
  evaluateBudget,
  fromCents,
  parseMonth,
  toCents,
} from '../../domain/index.js';
import type { CategorySummaryDto, MonthlySummaryInput, MonthlySummaryOutput } from '../dto.js';
import { sumAmounts } from '../mappers.js';
import type { ExpenseRepository } from '../ports/expense-repository.js';

/** Use case 4: per category and month, total spent, budget, remaining and status. */
export class MonthlySummary {
  constructor(private readonly repository: ExpenseRepository) {}

  execute(input: MonthlySummaryInput): MonthlySummaryOutput {
    const month = parseMonth(input.month);
    const expenses = this.repository.findExpensesByMonth(month);
    const budgets = new Map(this.repository.findAllBudgets().map((b) => [b.category, b.amount]));

    const categories: CategorySummaryDto[] = CATEGORY_CODES.map((category) => {
      const spent = sumAmounts(expenses.filter((e) => e.category === category));
      const budget = budgets.get(category) ?? null;
      return {
        category,
        categoryLabel: categoryLabel(category),
        spent,
        budget,
        remaining: budget === null ? null : fromCents(toCents(budget) - toCents(spent)),
        status: evaluateBudget(spent, budget),
      };
    });

    return {
      month,
      thresholdPercent: ALERT_THRESHOLD_PERCENT,
      categories,
      totalSpent: sumAmounts(expenses),
      totalBudget: fromCents([...budgets.values()].reduce((t, b) => t + toCents(b), 0)),
    };
  }
}
