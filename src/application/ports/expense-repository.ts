import type { Budget, Category, Expense } from '../../domain/index.js';

/**
 * Repository interface defined by the core. The use cases only know this contract;
 * the outer layers provide the implementations (in memory, JSON file, ...).
 */
export interface ExpenseRepository {
  nextExpenseId(): string;
  saveExpense(expense: Expense): void;
  /** Expenses of a month (YYYY-MM), optionally of a single category, ordered by date. */
  findExpensesByMonth(month: string, category?: Category): Expense[];

  saveBudget(budget: Budget): void;
  findBudget(category: Category): Budget | null;
  findAllBudgets(): Budget[];
}
