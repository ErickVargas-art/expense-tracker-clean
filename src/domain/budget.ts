import { parseCategory, type Category } from './category.js';
import { InvalidBudgetError } from './errors.js';
import { fromCents, toCents } from './money.js';

/** Entity: monthly budget of a category. It applies to every month. */
export class Budget {
  private constructor(
    readonly category: Category,
    readonly amount: number,
  ) {}

  /** Rule: the monthly budget (Bs) must be greater than zero. */
  static create(category: string, amount: number): Budget {
    if (!Number.isFinite(amount) || toCents(amount) <= 0) {
      throw new InvalidBudgetError(
        `El presupuesto debe ser un monto en Bs mayor que cero (recibido: ${amount}).`,
      );
    }
    return new Budget(parseCategory(category), fromCents(toCents(amount)));
  }
}
