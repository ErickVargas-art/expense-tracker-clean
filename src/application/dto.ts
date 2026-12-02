import type { BudgetStatus } from '../domain/index.js';

/* Plain input / output objects (DTO) of the use cases. They never expose entities. */

export interface SetBudgetInput {
  category: string;
  amount: number;
}

export interface SetBudgetOutput {
  category: string;
  categoryLabel: string;
  amount: number;
  previousAmount: number | null;
}

export interface RegisterExpenseInput {
  amount: number;
  category: string;
  date: string;
  description: string;
}

export type BudgetAlert = 'CERCA DEL LÍMITE' | 'EXCEDIDO';

export interface ExpenseDto {
  id: string;
  amount: number;
  category: string;
  categoryLabel: string;
  date: string;
  description: string;
}

export interface RegisterExpenseOutput {
  expense: ExpenseDto;
  month: string;
  monthTotal: number;
  budget: number | null;
  usedPercent: number | null;
  thresholdPercent: number;
  alert: BudgetAlert | null;
}

export interface ListExpensesInput {
  month: string;
  category?: string;
}

export interface ListExpensesOutput {
  month: string;
  category: string | null;
  expenses: ExpenseDto[];
  total: number;
}

export interface MonthlySummaryInput {
  month: string;
}

export interface CategorySummaryDto {
  category: string;
  categoryLabel: string;
  spent: number;
  budget: number | null;
  remaining: number | null;
  status: BudgetStatus;
}

export interface MonthlySummaryOutput {
  month: string;
  thresholdPercent: number;
  categories: CategorySummaryDto[];
  totalSpent: number;
  totalBudget: number;
}
