import type { Clock } from '../application/index.js';

/** Real clock of the operating system. */
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
