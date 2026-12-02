import type { Clock } from '../../src/application/index.js';

/** Clock that always returns the same moment, so tests do not depend on the real date. */
export class FixedClock implements Clock {
  constructor(private readonly moment: Date) {}

  now(): Date {
    return this.moment;
  }
}

/** 2 December 2026, 10:00 local time. */
export const DECEMBER_2_2026 = new FixedClock(new Date(2026, 11, 2, 10, 0, 0));
