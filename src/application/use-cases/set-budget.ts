import { Budget, categoryLabel } from '../../domain/index.js';
import type { SetBudgetInput, SetBudgetOutput } from '../dto.js';
import type { ExpenseRepository } from '../ports/expense-repository.js';

/** Use case 1: defines (or modifies) the monthly budget of a category. */
export class SetBudget {
  constructor(private readonly repository: ExpenseRepository) {}

  execute(input: SetBudgetInput): SetBudgetOutput {
    const budget = Budget.create(input.category, input.amount);
    const previous = this.repository.findBudget(budget.category);
    this.repository.saveBudget(budget);
    return {
      category: budget.category,
      categoryLabel: categoryLabel(budget.category),
      amount: budget.amount,
      previousAmount: previous?.amount ?? null,
    };
  }
}
