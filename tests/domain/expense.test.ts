import { describe, expect, it } from 'vitest';
import {
  Expense,
  FutureDateError,
  InvalidAmountError,
  InvalidCategoryError,
  InvalidDateError,
  MAX_EXPENSE_AMOUNT,
} from '../../src/domain/index.js';

const TODAY = '2026-12-02';
const valid = {
  id: '1',
  amount: 120.5,
  category: 'alimentacion',
  date: '2026-12-01',
  description: 'Mercado Campesino',
};

describe('Expense entity', () => {
  it('creates a valid expense', () => {
    const expense = Expense.create(valid, TODAY);
    expect(expense.amount).toBe(120.5);
    expect(expense.category).toBe('alimentacion');
    expect(expense.month).toBe('2026-12');
  });

  it('uses 900 Bs as the maximum amount per expense (CI 12687286, D2 = 8)', () => {
    expect(MAX_EXPENSE_AMOUNT).toBe(900);
  });

  it.each([0, -15, Number.NaN])('rejects a non positive amount (%s)', (amount) => {
    expect(() => Expense.create({ ...valid, amount }, TODAY)).toThrow(InvalidAmountError);
  });

  it('rejects an amount above the maximum per expense', () => {
    expect(() => Expense.create({ ...valid, amount: 900.01 }, TODAY)).toThrow(
      /supera el máximo permitido por gasto \(900 Bs\)/,
    );
  });

  it('accepts an amount exactly equal to the maximum', () => {
    expect(Expense.create({ ...valid, amount: 900 }, TODAY).amount).toBe(900);
  });

  it('rejects a category that is not one of the 5 categories', () => {
    expect(() => Expense.create({ ...valid, category: 'mascotas' }, TODAY)).toThrow(
      InvalidCategoryError,
    );
  });

  it('rejects a future date', () => {
    expect(() => Expense.create({ ...valid, date: '2026-12-03' }, TODAY)).toThrow(FutureDateError);
  });

  it('accepts an expense dated today', () => {
    expect(Expense.create({ ...valid, date: TODAY }, TODAY).date).toBe(TODAY);
  });

  it('rejects a date that does not exist', () => {
    expect(() => Expense.create({ ...valid, date: '2026-02-30' }, TODAY)).toThrow(InvalidDateError);
  });
});
