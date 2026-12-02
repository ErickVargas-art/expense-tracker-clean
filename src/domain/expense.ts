import { MAX_EXPENSE_AMOUNT } from './business-rules.js';
import { monthOf, parseDate } from './calendar.js';
import { parseCategory, type Category } from './category.js';
import { FutureDateError, InvalidAmountError, InvalidDescriptionError } from './errors.js';
import { fromCents, toCents } from './money.js';

export interface ExpenseProps {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

/** Entity: a personal expense. It can only exist if it satisfies the business rules. */
export class Expense {
  private constructor(
    readonly id: string,
    readonly amount: number,
    readonly category: Category,
    readonly date: string,
    readonly description: string,
  ) {}

  /**
   * Creates a new expense validating every rule.
   * @param today current date (YYYY-MM-DD), used to reject future dates.
   */
  static create(props: ExpenseProps, today: string): Expense {
    const amount = Expense.validateAmount(props.amount);
    const category = parseCategory(props.category);
    const date = parseDate(props.date);
    if (date > today) {
      throw new FutureDateError(
        `La fecha ${date} es futura. Solo se registran gastos hasta hoy (${today}).`,
      );
    }
    const description = props.description.trim();
    if (description.length === 0) {
      throw new InvalidDescriptionError('La descripción del gasto no puede estar vacía.');
    }
    return new Expense(props.id, amount, category, date, description);
  }

  /** Rebuilds an expense that was already validated and stored. */
  static restore(props: ExpenseProps): Expense {
    return new Expense(
      props.id,
      props.amount,
      parseCategory(props.category),
      parseDate(props.date),
      props.description,
    );
  }

  /** Rule: amount greater than zero and not above the maximum per expense. */
  private static validateAmount(amount: number): number {
    if (!Number.isFinite(amount) || toCents(amount) <= 0) {
      throw new InvalidAmountError(
        `El monto debe ser un número mayor que cero (recibido: ${amount}).`,
      );
    }
    if (toCents(amount) > toCents(MAX_EXPENSE_AMOUNT)) {
      throw new InvalidAmountError(
        `El monto ${amount} Bs supera el máximo permitido por gasto (${MAX_EXPENSE_AMOUNT} Bs).`,
      );
    }
    return fromCents(toCents(amount));
  }

  get month(): string {
    return monthOf(this.date);
  }
}
