import { describe, expect, it } from 'vitest';
import { CliController } from '../../src/adapters/controllers/cli-controller.js';
import { TextPresenter } from '../../src/adapters/presenters/text-presenter.js';
import {
  ListExpenses,
  MonthlySummary,
  RegisterExpense,
  SetBudget,
} from '../../src/application/index.js';
import { InMemoryExpenseRepository } from '../../src/infrastructure/persistence/in-memory-expense-repository.js';
import { DECEMBER_2_2026 } from '../support/fixed-clock.js';

function controller() {
  const repository = new InMemoryExpenseRepository();
  return new CliController(
    {
      setBudget: new SetBudget(repository),
      registerExpense: new RegisterExpense(repository, DECEMBER_2_2026),
      listExpenses: new ListExpenses(repository),
      monthlySummary: new MonthlySummary(repository),
    },
    new TextPresenter('Erick Vargas Romero'),
    { budgets: [], expenses: [] },
  );
}

describe('CliController', () => {
  it('converts text options into a DTO and executes the use case', () => {
    const result = controller().handle('budget', { category: 'ocio', amount: '150,50' });
    expect(result.exitCode).toBe(0);
    expect(result.output).toContain('Ocio y entretenimiento -> Bs 150.50 por mes');
  });

  it('returns a clear message and exit code 1 when a business rule fails', () => {
    const result = controller().handle('add', {
      amount: '950',
      category: 'ocio',
      date: '2026-12-01',
      description: 'Concierto',
    });
    expect(result).toEqual({
      exitCode: 1,
      output: 'ERROR: El monto 950 Bs supera el máximo permitido por gasto (900 Bs).',
    });
  });

  it('reports missing options', () => {
    expect(controller().handle('summary', {}).output).toBe('ERROR: Falta la opción --month.');
  });
});
