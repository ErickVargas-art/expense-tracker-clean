import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { OutputFormat } from '../adapters/presenters/presenter.js';

export const OWNER_NAME = 'Erick Vargas Romero';

export type RepositoryKind = 'file' | 'memory';

export interface AppConfig {
  repository: RepositoryKind;
  dataFile: string;
  outputFormat: OutputFormat;
}

/**
 * Reads the configuration from the environment (and from a .env file if it exists).
 * Command line options have priority over environment variables.
 */
export function loadConfig(overrides: { format?: string; repository?: string }): AppConfig {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const env = process.env;
  return {
    repository: oneOf(overrides.repository ?? env.REPOSITORY, ['file', 'memory'], 'file'),
    dataFile: resolve(env.DATA_FILE ?? 'data/expenses.json'),
    outputFormat: oneOf(overrides.format ?? env.OUTPUT_FORMAT, ['text', 'json'], 'text'),
  };
}

function oneOf<T extends string>(value: string | undefined, allowed: T[], fallback: T): T {
  if (value === undefined || value === '') return fallback;
  if ((allowed as string[]).includes(value)) return value as T;
  throw new Error(`Valor de configuración inválido "${value}". Use: ${allowed.join(' | ')}.`);
}
