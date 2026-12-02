import type { ExpenseRepository } from '../../application/index.js';
import type { Budget, Category, Expense } from '../../domain/index.js';
import { byDateThenId } from './ordering.js';

/** Repository implementation that keeps the data in memory (used by the tests). */
export class InMemoryExpenseRepository implements ExpenseRepository {
  private readonly expenses: Expense[] = [];
  private readonly budgets = new Map<Category, Budget>();

  nextExpenseId(): string {
    return String(this.expenses.length + 1);
  }

  saveExpense(expense: Expense): void {
    this.expenses.push(expense);
  }

  findExpensesByMonth(month: string, category?: Category): Expense[] {
    return this.expenses
      .filter((e) => e.month === month && (category === undefined || e.category === category))
      .sort(byDateThenId);
  }

  saveBudget(budget: Budget): void {
    this.budgets.set(budget.category, budget);
  }

  findBudget(category: Category): Budget | null {
    return this.budgets.get(category) ?? null;
  }

  findAllBudgets(): Budget[] {
    return [...this.budgets.values()];
  }
}
