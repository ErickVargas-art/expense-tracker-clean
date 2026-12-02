import { InvalidDateError } from './errors.js';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_PATTERN = /^(\d{4})-(\d{2})$/;

/** Validates an ISO calendar date (YYYY-MM-DD) and returns it normalised. */
export function parseDate(value: string): string {
  const text = value.trim();
  const match = DATE_PATTERN.exec(text);
  if (!match) {
    throw new InvalidDateError(`La fecha "${value}" no es válida. Use el formato AAAA-MM-DD.`);
  }
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    throw new InvalidDateError(`La fecha "${value}" no existe en el calendario.`);
  }
  return text;
}

/** Validates a month (YYYY-MM). */
export function parseMonth(value: string): string {
  const text = value.trim();
  const match = MONTH_PATTERN.exec(text);
  const month = match ? Number(match[2]) : 0;
  if (!match || month < 1 || month > 12) {
    throw new InvalidDateError(`El mes "${value}" no es válido. Use el formato AAAA-MM.`);
  }
  return text;
}

/** Month (YYYY-MM) that contains an ISO date. */
export function monthOf(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** Local calendar date of a moment, as YYYY-MM-DD. */
export function toIsoDate(moment: Date): string {
  const y = moment.getFullYear();
  const m = String(moment.getMonth() + 1).padStart(2, '0');
  const d = String(moment.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
