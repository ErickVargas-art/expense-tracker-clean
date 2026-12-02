import { parseCategory, parseMonth } from '../../domain/index.js';
import type { ListExpensesInput, ListExpensesOutput } from '../dto.js';
import { sumAmounts, toExpenseDto } from '../mappers.js';
import type { ExpenseRepository } from '../ports/expense-repository.js';

/** Use case 3: lists the expenses of a month, optionally filtered by category. */
export class ListExpenses {
  constructor(private readonly repository: ExpenseRepository) {}

  execute(input: ListExpensesInput): ListExpensesOutput {
    const month = parseMonth(input.month);
    const category = input.category ? parseCategory(input.category) : undefined;
    const expenses = this.repository.findExpensesByMonth(month, category);
    return {
      month,
      category: category ?? null,
      expenses: expenses.map(toExpenseDto),
      total: sumAmounts(expenses),
    };
  }
}
