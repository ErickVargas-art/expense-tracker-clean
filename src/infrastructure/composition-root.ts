import { CliController } from '../adapters/controllers/cli-controller.js';
import { JsonPresenter } from '../adapters/presenters/json-presenter.js';
import type { Presenter } from '../adapters/presenters/presenter.js';
import { TextPresenter } from '../adapters/presenters/text-presenter.js';
import {
  ListExpenses,
  MonthlySummary,
  RegisterExpense,
  SetBudget,
  type ExpenseRepository,
} from '../application/index.js';
import { OWNER_NAME, type AppConfig } from './config.js';
import { InMemoryExpenseRepository } from './persistence/in-memory-expense-repository.js';
import { JsonFileExpenseRepository } from './persistence/json-file-expense-repository.js';
import { SAMPLE_DATA } from './sample-data.js';
import { SystemClock } from './system-clock.js';

/**
 * Composition root: the only place where concrete implementations are chosen and
 * the dependencies of every layer are wired together.
 */
export function buildCliController(config: AppConfig): CliController {
  const repository: ExpenseRepository =
    config.repository === 'memory'
      ? new InMemoryExpenseRepository()
      : new JsonFileExpenseRepository(config.dataFile);

  const presenter: Presenter =
    config.outputFormat === 'json' ? new JsonPresenter(OWNER_NAME) : new TextPresenter(OWNER_NAME);

  const clock = new SystemClock();

  return new CliController(
    {
      setBudget: new SetBudget(repository),
      registerExpense: new RegisterExpense(repository, clock),
      listExpenses: new ListExpenses(repository),
      monthlySummary: new MonthlySummary(repository),
    },
    presenter,
    SAMPLE_DATA,
  );
}
