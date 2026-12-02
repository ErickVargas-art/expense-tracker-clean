import { categoryLabel, fromCents, toCents, type Expense } from '../domain/index.js';
import type { ExpenseDto } from './dto.js';

export function toExpenseDto(expense: Expense): ExpenseDto {
  return {
    id: expense.id,
    amount: expense.amount,
    category: expense.category,
    categoryLabel: categoryLabel(expense.category),
    date: expense.date,
    description: expense.description,
  };
}

export function sumAmounts(expenses: readonly Expense[]): number {
  return fromCents(expenses.reduce((total, e) => total + toCents(e.amount), 0));
}
