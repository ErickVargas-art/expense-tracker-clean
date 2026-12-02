/**
 * Values personalised from the author's identity card (only digits).
 * D1 = last digit, D2 = second to last digit.
 * They are business rules, so they are defined once, here, in the core.
 */
const IDENTITY_CARD = '12687286';

const D1 = Number(IDENTITY_CARD.at(-1)); // 6
const D2 = Number(IDENTITY_CARD.at(-2)); // 8

/** Alert threshold as a percentage of the budget: 70 + D1 = 76 %. */
export const ALERT_THRESHOLD_PERCENT = 70 + D1;

/** Maximum amount for a single expense in Bs: (D2 + 1) x 100 = 900 Bs. */
export const MAX_EXPENSE_AMOUNT = (D2 + 1) * 100;
