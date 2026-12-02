import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { ExpenseRepository } from '../../application/index.js';
import { Budget, Expense, type Category } from '../../domain/index.js';
import { byDateThenId } from './ordering.js';

/** Shape of the JSON file. Records are plain data, never entities. */
interface ExpenseRecord {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

interface BudgetRecord {
  category: string;
  amount: number;
}

interface DataFile {
  lastExpenseId: number;
  budgets: BudgetRecord[];
  expenses: ExpenseRecord[];
}

const EMPTY: DataFile = { lastExpenseId: 0, budgets: [], expenses: [] };

/**
 * Persistent repository: stores budgets and expenses in a JSON file, so the data
 * survives restarts. It translates between records and domain entities.
 */
export class JsonFileExpenseRepository implements ExpenseRepository {
  constructor(private readonly filePath: string) {}

  nextExpenseId(): string {
    return String(this.read().lastExpenseId + 1);
  }

  saveExpense(expense: Expense): void {
    const data = this.read();
    data.expenses.push({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
    });
    data.lastExpenseId = Math.max(data.lastExpenseId, Number(expense.id));
    this.write(data);
  }

  findExpensesByMonth(month: string, category?: Category): Expense[] {
    return this.read()
      .expenses.map((record) => Expense.restore(record))
      .filter((e) => e.month === month && (category === undefined || e.category === category))
      .sort(byDateThenId);
  }

  saveBudget(budget: Budget): void {
    const data = this.read();
    data.budgets = data.budgets.filter((b) => b.category !== budget.category);
    data.budgets.push({ category: budget.category, amount: budget.amount });
    this.write(data);
  }

  findBudget(category: Category): Budget | null {
    const record = this.read().budgets.find((b) => b.category === category);
    return record ? Budget.create(record.category, record.amount) : null;
  }

  findAllBudgets(): Budget[] {
    return this.read().budgets.map((b) => Budget.create(b.category, b.amount));
  }

  private read(): DataFile {
    if (!existsSync(this.filePath)) return structuredClone(EMPTY);
    return { ...EMPTY, ...(JSON.parse(readFileSync(this.filePath, 'utf8')) as DataFile) };
  }

  /** Writes to a temporary file and renames it, so a crash never leaves a half-written file. */
  private write(data: DataFile): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    renameSync(tmp, this.filePath);
  }
}
