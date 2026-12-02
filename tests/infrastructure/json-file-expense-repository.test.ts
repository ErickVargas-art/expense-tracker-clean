import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MonthlySummary, RegisterExpense, SetBudget } from '../../src/application/index.js';
import { JsonFileExpenseRepository } from '../../src/infrastructure/persistence/json-file-expense-repository.js';
import { DECEMBER_2_2026 } from '../support/fixed-clock.js';

let dir: string;
let file: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'expense-tracker-'));
  file = join(dir, 'nested', 'expenses.json');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('JsonFileExpenseRepository (integration)', () => {
  it('keeps budgets and expenses after the system is restarted', () => {
    const first = new JsonFileExpenseRepository(file);
    new SetBudget(first).execute({ category: 'vivienda', amount: 800 });
    const register = new RegisterExpense(first, DECEMBER_2_2026);
    register.execute({
      amount: 350,
      category: 'vivienda',
      date: '2026-12-01',
      description: 'Alquiler',
    });
    register.execute({ amount: 280, category: 'vivienda', date: '2026-12-02', description: 'Luz' });

    // A new instance simulates closing and opening the system again.
    const second = new JsonFileExpenseRepository(file);
    expect(second.findBudget('vivienda')?.amount).toBe(800);
    expect(second.findExpensesByMonth('2026-12').map((e) => e.description)).toEqual([
      'Alquiler',
      'Luz',
    ]);
    expect(second.nextExpenseId()).toBe('3');

    const summary = new MonthlySummary(second).execute({ month: '2026-12' });
    expect(summary.categories.find((c) => c.category === 'vivienda')).toMatchObject({
      spent: 630,
      remaining: 170,
      status: 'CERCA DEL LÍMITE',
    });
  });

  it('stores plain JSON records and replaces the budget of a category', () => {
    const repository = new JsonFileExpenseRepository(file);
    new SetBudget(repository).execute({ category: 'ocio', amount: 200 });
    new SetBudget(repository).execute({ category: 'ocio', amount: 250 });

    const raw = JSON.parse(readFileSync(file, 'utf8'));
    expect(raw.budgets).toEqual([{ category: 'ocio', amount: 250 }]);
  });

  it('starts empty when the file does not exist', () => {
    const repository = new JsonFileExpenseRepository(file);
    expect(repository.findAllBudgets()).toEqual([]);
    expect(repository.nextExpenseId()).toBe('1');
  });
});
