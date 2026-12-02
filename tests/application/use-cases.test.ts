import { beforeEach, describe, expect, it } from 'vitest';
import {
  ListExpenses,
  MonthlySummary,
  RegisterExpense,
  SetBudget,
} from '../../src/application/index.js';
import {
  FutureDateError,
  InvalidAmountError,
  InvalidCategoryError,
} from '../../src/domain/index.js';
import { InMemoryExpenseRepository } from '../../src/infrastructure/persistence/in-memory-expense-repository.js';
import { DECEMBER_2_2026 } from '../support/fixed-clock.js';

let repository: InMemoryExpenseRepository;
let setBudget: SetBudget;
let registerExpense: RegisterExpense;

const expense = (amount: number, category = 'transporte', date = '2026-12-01') =>
  registerExpense.execute({ amount, category, date, description: 'Pasaje' });

beforeEach(() => {
  repository = new InMemoryExpenseRepository();
  setBudget = new SetBudget(repository);
  registerExpense = new RegisterExpense(repository, DECEMBER_2_2026);
});

describe('SetBudget', () => {
  it('defines a budget and allows modifying it later', () => {
    expect(setBudget.execute({ category: 'transporte', amount: 300 }).previousAmount).toBeNull();
    const updated = setBudget.execute({ category: 'transporte', amount: 400 });
    expect(updated).toMatchObject({ amount: 400, previousAmount: 300 });
    expect(repository.findBudget('transporte')?.amount).toBe(400);
  });
});

describe('RegisterExpense', () => {
  beforeEach(() => {
    setBudget.execute({ category: 'transporte', amount: 100 });
  });

  it('registers without alert while the month total is below 76 %', () => {
    const result = expense(75);
    expect(result.alert).toBeNull();
    expect(result.monthTotal).toBe(75);
  });

  it('alerts CERCA DEL LÍMITE when the accumulated total reaches 76 %', () => {
    expense(50);
    const result = expense(26);
    expect(result.monthTotal).toBe(76);
    expect(result.alert).toBe('CERCA DEL LÍMITE');
  });

  it('alerts EXCEDIDO when the total passes 100 %, and still registers the expense', () => {
    expense(90);
    const result = expense(20);
    expect(result.alert).toBe('EXCEDIDO');
    expect(repository.findExpensesByMonth('2026-12')).toHaveLength(2);
  });

  it('only accumulates expenses of the same category and month', () => {
    expense(70, 'transporte', '2026-11-30');
    expense(70, 'alimentacion');
    expect(expense(10).monthTotal).toBe(10);
  });

  it('registers without alert when the category has no budget', () => {
    const result = expense(500, 'ocio');
    expect(result).toMatchObject({ alert: null, budget: null });
  });

  it('rejects invalid expenses and does not save them', () => {
    expect(() => expense(901)).toThrow(InvalidAmountError);
    expect(() => expense(10, 'viajes')).toThrow(InvalidCategoryError);
    expect(() => expense(10, 'transporte', '2026-12-03')).toThrow(FutureDateError);
    expect(repository.findExpensesByMonth('2026-12')).toHaveLength(0);
  });
});

describe('ListExpenses', () => {
  it('lists the expenses of a month, with an optional category filter', () => {
    expense(10, 'transporte', '2026-12-02');
    expense(20, 'alimentacion', '2026-12-01');
    expense(30, 'transporte', '2026-11-15');
    const list = new ListExpenses(repository);

    const all = list.execute({ month: '2026-12' });
    expect(all.expenses.map((e) => e.amount)).toEqual([20, 10]);
    expect(all.total).toBe(30);

    const filtered = list.execute({ month: '2026-12', category: 'transporte' });
    expect(filtered.expenses).toHaveLength(1);
    expect(filtered.category).toBe('transporte');
  });
});

describe('MonthlySummary', () => {
  it('returns spent, budget, remaining and status for every category', () => {
    setBudget.execute({ category: 'transporte', amount: 100 });
    setBudget.execute({ category: 'alimentacion', amount: 100 });
    setBudget.execute({ category: 'educacion', amount: 100 });
    expense(80, 'transporte');
    expense(120, 'alimentacion');
    expense(10, 'educacion');

    const summary = new MonthlySummary(repository).execute({ month: '2026-12' });
    const status = Object.fromEntries(summary.categories.map((c) => [c.category, c.status]));

    expect(status).toEqual({
      alimentacion: 'EXCEDIDO',
      transporte: 'CERCA DEL LÍMITE',
      vivienda: 'SIN PRESUPUESTO',
      educacion: 'OK',
      ocio: 'SIN PRESUPUESTO',
    });
    expect(summary.categories.find((c) => c.category === 'alimentacion')?.remaining).toBe(-20);
    expect(summary).toMatchObject({ totalSpent: 210, totalBudget: 300, thresholdPercent: 76 });
  });
});
