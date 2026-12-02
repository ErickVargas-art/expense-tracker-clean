import {
  ALERT_THRESHOLD_PERCENT,
  BudgetStatus,
  evaluateBudget,
  Expense,
  toIsoDate,
} from '../../domain/index.js';
import type { BudgetAlert, RegisterExpenseInput, RegisterExpenseOutput } from '../dto.js';
import { sumAmounts, toExpenseDto } from '../mappers.js';
import type { Clock } from '../ports/clock.js';
import type { ExpenseRepository } from '../ports/expense-repository.js';

/**
 * Use case 2: registers an expense. After saving it, it computes the accumulated total of
 * its category in the month of the expense (including the new one) and compares it with
 * the budget. The expense is always registered; the alert is only informative.
 */
export class RegisterExpense {
  constructor(
    private readonly repository: ExpenseRepository,
    private readonly clock: Clock,
  ) {}

  execute(input: RegisterExpenseInput): RegisterExpenseOutput {
    const today = toIsoDate(this.clock.now());
    const expense = Expense.create({ id: this.repository.nextExpenseId(), ...input }, today);
    this.repository.saveExpense(expense);

    const monthExpenses = this.repository.findExpensesByMonth(expense.month, expense.category);
    const monthTotal = sumAmounts(monthExpenses);
    const budget = this.repository.findBudget(expense.category)?.amount ?? null;

    return {
      expense: toExpenseDto(expense),
      month: expense.month,
      monthTotal,
      budget,
      usedPercent: budget === null ? null : Math.round((monthTotal / budget) * 10000) / 100,
      thresholdPercent: ALERT_THRESHOLD_PERCENT,
      alert: toAlert(evaluateBudget(monthTotal, budget)),
    };
  }
}

function toAlert(status: BudgetStatus): BudgetAlert | null {
  if (status === BudgetStatus.EXCEEDED || status === BudgetStatus.NEAR_LIMIT) return status;
  return null;
}
