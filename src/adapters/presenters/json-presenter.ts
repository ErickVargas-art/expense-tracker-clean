import type {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from '../../application/index.js';
import type { ErrorView, Presenter } from './presenter.js';

/** Machine readable output: every response is a JSON document. */
export class JsonPresenter implements Presenter {
  constructor(private readonly ownerName: string) {}

  private render(operation: string, data: unknown): string {
    return JSON.stringify({ owner: this.ownerName, operation, ok: true, data }, null, 2);
  }

  welcome(): string {
    return this.render('welcome', {
      message: `Bienvenido, ${this.ownerName}, al sistema de control de gastos personales.`,
      commands: ['budget', 'add', 'list', 'summary', 'seed'],
    });
  }

  budgetSet(output: SetBudgetOutput): string {
    return this.render('setBudget', output);
  }

  expenseRegistered(output: RegisterExpenseOutput): string {
    return this.render('registerExpense', output);
  }

  expenseList(output: ListExpensesOutput): string {
    return this.render('listExpenses', output);
  }

  monthlySummary(output: MonthlySummaryOutput): string {
    return this.render('monthlySummary', output);
  }

  error(error: ErrorView): string {
    return JSON.stringify({ owner: this.ownerName, ok: false, error }, null, 2);
  }
}
