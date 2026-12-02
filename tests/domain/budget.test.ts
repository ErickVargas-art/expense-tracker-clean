import { describe, expect, it } from 'vitest';
import {
  ALERT_THRESHOLD_PERCENT,
  Budget,
  BudgetStatus,
  evaluateBudget,
  InvalidBudgetError,
} from '../../src/domain/index.js';

describe('Budget entity', () => {
  it('creates a monthly budget for a category', () => {
    const budget = Budget.create('transporte', 300);
    expect(budget.category).toBe('transporte');
    expect(budget.amount).toBe(300);
  });

  it.each([0, -100])('rejects a budget that is not greater than zero (%s)', (amount) => {
    expect(() => Budget.create('transporte', amount)).toThrow(InvalidBudgetError);
  });
});

describe('evaluateBudget', () => {
  it('uses 76 % as alert threshold (CI 12687286, D1 = 6)', () => {
    expect(ALERT_THRESHOLD_PERCENT).toBe(76);
  });

  it('is OK below the threshold', () => {
    expect(evaluateBudget(75.99, 100)).toBe(BudgetStatus.OK);
  });

  it('is CERCA DEL LÍMITE exactly at the threshold', () => {
    expect(evaluateBudget(76, 100)).toBe(BudgetStatus.NEAR_LIMIT);
  });

  it('is CERCA DEL LÍMITE at exactly 100 % of the budget', () => {
    expect(evaluateBudget(100, 100)).toBe(BudgetStatus.NEAR_LIMIT);
  });

  it('is EXCEDIDO above 100 % of the budget', () => {
    expect(evaluateBudget(100.01, 100)).toBe(BudgetStatus.EXCEEDED);
  });

  it('is SIN PRESUPUESTO when the category has no budget', () => {
    expect(evaluateBudget(50, null)).toBe(BudgetStatus.NO_BUDGET);
  });
});
