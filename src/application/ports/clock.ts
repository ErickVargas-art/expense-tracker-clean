/** Gives the current date to the use cases, so the "no future dates" rule is testable. */
export interface Clock {
  now(): Date;
}
