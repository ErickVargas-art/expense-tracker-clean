import type {
  ListExpenses,
  MonthlySummary,
  RegisterExpense,
  RegisterExpenseInput,
  SetBudget,
  SetBudgetInput,
} from '../../application/index.js';
import { DomainError } from '../../domain/index.js';
import type { Presenter } from '../presenters/presenter.js';

export type CliOptions = Partial<Record<string, string>>;

export interface CliResult {
  output: string;
  exitCode: number;
}

export interface UseCases {
  setBudget: SetBudget;
  registerExpense: RegisterExpense;
  listExpenses: ListExpenses;
  monthlySummary: MonthlySummary;
}

export interface SampleData {
  budgets: SetBudgetInput[];
  expenses: RegisterExpenseInput[];
}

/** Input error of the interface (missing or malformed option), not a business rule. */
class InputError extends Error {}

/**
 * Controller of the console interface: converts the text options typed by the user into
 * input DTOs, executes the use case and hands the output DTO to the presenter.
 */
export class CliController {
  constructor(
    private readonly useCases: UseCases,
    private readonly presenter: Presenter,
    private readonly sampleData: SampleData,
  ) {}

  handle(command: string | undefined, options: CliOptions): CliResult {
    try {
      return { output: this.dispatch(command, options), exitCode: 0 };
    } catch (error) {
      if (error instanceof DomainError || error instanceof InputError) {
        const type = error instanceof DomainError ? error.name : 'InputError';
        return { output: this.presenter.error({ type, message: error.message }), exitCode: 1 };
      }
      throw error;
    }
  }

  private dispatch(command: string | undefined, o: CliOptions): string {
    switch (command) {
      case undefined:
      case 'help':
        return this.presenter.welcome();
      case 'budget':
        return this.presenter.budgetSet(
          this.useCases.setBudget.execute({
            category: required(o, 'category'),
            amount: number(o, 'amount'),
          }),
        );
      case 'add':
        return this.presenter.expenseRegistered(
          this.useCases.registerExpense.execute({
            amount: number(o, 'amount'),
            category: required(o, 'category'),
            date: required(o, 'date'),
            description: required(o, 'description'),
          }),
        );
      case 'list':
        return this.presenter.expenseList(
          this.useCases.listExpenses.execute({
            month: required(o, 'month'),
            ...(o.category ? { category: o.category } : {}),
          }),
        );
      case 'summary':
        return this.presenter.monthlySummary(
          this.useCases.monthlySummary.execute({ month: required(o, 'month') }),
        );
      case 'seed':
        return this.seed();
      default:
        throw new InputError(`Comando desconocido "${command}". Use "help" para ver los comandos.`);
    }
  }

  private seed(): string {
    const output = this.sampleData.budgets.map((b) =>
      this.presenter.budgetSet(this.useCases.setBudget.execute(b)),
    );
    for (const e of this.sampleData.expenses) {
      output.push(this.presenter.expenseRegistered(this.useCases.registerExpense.execute(e)));
    }
    return output.join('\n\n');
  }
}

function required(options: CliOptions, name: string): string {
  const value = options[name]?.trim();
  if (!value) throw new InputError(`Falta la opción --${name}.`);
  return value;
}

function number(options: CliOptions, name: string): number {
  const text = required(options, name).replace(',', '.');
  const value = Number(text);
  if (!Number.isFinite(value)) {
    throw new InputError(`La opción --${name} debe ser un número (recibido: "${text}").`);
  }
  return value;
}
