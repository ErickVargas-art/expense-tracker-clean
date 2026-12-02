import type {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from '../../application/index.js';

export interface ErrorView {
  type: string;
  message: string;
}

/** Turns the output DTOs of the use cases into text that is shown to the user. */
export interface Presenter {
  welcome(): string;
  budgetSet(output: SetBudgetOutput): string;
  expenseRegistered(output: RegisterExpenseOutput): string;
  expenseList(output: ListExpensesOutput): string;
  monthlySummary(output: MonthlySummaryOutput): string;
  error(error: ErrorView): string;
}

export type OutputFormat = 'text' | 'json';
